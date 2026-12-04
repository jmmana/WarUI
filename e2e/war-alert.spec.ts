import { expect, test } from '@playwright/test';

test('built-in alert surfaces maintain text contrast through gradient, inverse and monochrome treatments', async ({
  page,
}) => {
  await page.goto('/e2e/fixtures/war-alert.html');
  const failures = await page.evaluate(async () => {
    await customElements.whenDefined('war-alert');
    const main = document.querySelector('main')!;
    const failures: string[] = [];
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const pixel = canvas.getContext('2d', { willReadFrequently: true })!;
    function luminance(color: string, monochrome: boolean): number {
      pixel.clearRect(0, 0, 1, 1);
      pixel.fillStyle = color;
      pixel.fillRect(0, 0, 1, 1);
      const coefficients = [0.2126, 0.7152, 0.0722] as const;
      let channels = [...pixel.getImageData(0, 0, 1, 1).data]
        .slice(0, 3)
        .map((value) => value / 255);
      if (monochrome) {
        const gray = channels.reduce(
          (total, value, index) => total + value * coefficients[index]!,
          0,
        );
        channels = [gray, gray, gray];
      }
      return channels.reduce((total, channel, index) => {
        const linear =
          channel <= 0.04045
            ? channel / 12.92
            : ((channel + 0.055) / 1.055) ** 2.4;
        return total + linear * coefficients[index]!;
      }, 0);
    }
    for (const theme of ['light', 'dark', 'high-contrast']) {
      main.dataset.warTheme = theme;
      for (const severity of [
        'info',
        'success',
        'warning',
        'error',
        'neutral',
      ]) {
        for (const appearance of ['soft', 'outlined', 'filled']) {
          for (const inverse of [false, true]) {
            const alert = document.createElement('war-alert');
            alert.textContent = 'Review the highlighted entries.';
            alert.setAttribute('severity', severity);
            alert.setAttribute('appearance', appearance);
            alert.setAttribute('surface', 'gradient');
            alert.toggleAttribute('inverse', inverse);
            main.append(alert);
            await (alert as HTMLElement & { updateComplete: Promise<boolean> })
              .updateComplete;
            const base = alert.shadowRoot!.querySelector('[part="base"]')!;
            const style = getComputedStyle(base);
            const gradientColors =
              style.backgroundImage.match(
                /(?:color\(srgb[^)]+\)|rgba?\([^)]+\))/g,
              ) ?? [];
            if (gradientColors.length < 2)
              failures.push(
                `${theme}/${severity}/${appearance} missing gradient`,
              );
            for (const monochrome of [false, true]) {
              const text = luminance(style.color, monochrome);
              for (const color of [style.backgroundColor, ...gradientColors]) {
                const background = luminance(color, monochrome);
                const ratio =
                  (Math.max(text, background) + 0.05) /
                  (Math.min(text, background) + 0.05);
                if (ratio < 4.5)
                  failures.push(
                    `${theme}/${severity}/${appearance}/inverse=${inverse}/monochrome=${monochrome}: ${ratio.toFixed(2)}`,
                  );
              }
            }
            alert.remove();
          }
        }
      }
    }
    return failures;
  });
  expect(failures).toEqual([]);
});

test('density preserves accessible targets, hidden icons preserve alignment, and elevation preserves dimensions', async ({
  page,
}) => {
  await page.goto('/e2e/fixtures/war-alert.html');
  const metrics = await page.evaluate(async () => {
    await customElements.whenDefined('war-alert');
    const alert = document.createElement('war-alert') as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    alert.textContent = 'Review the highlighted entries.';
    const action = document.createElement('button');
    action.slot = 'actions';
    action.textContent = 'Review';
    alert.append(action);
    alert.setAttribute('dismissible', '');
    alert.setAttribute('density', 'compact');
    alert.setAttribute('appearance', 'outlined');
    alert.setAttribute('accent', '');
    alert.dir = 'rtl';
    document.querySelector('main')!.append(alert);
    await alert.updateComplete;
    const part = (name: string) =>
      alert.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;
    const bounds = (name: string) => part(name).getBoundingClientRect();
    const initial = bounds('base');
    const icon = bounds('icon');
    const message = bounds('content');
    const close = bounds('close');
    const accent = bounds('accent');
    alert.setAttribute('show-icon', 'false');
    alert.setAttribute('elevation', '2');
    await alert.updateComplete;
    const hiddenIcon = bounds('icon');
    const unchanged = bounds('base');
    const hiddenVisibility = getComputedStyle(part('icon')).visibility;
    const shadow = getComputedStyle(part('base')).boxShadow;
    const sameTextPosition = bounds('content').left === message.left;
    const actionHeight = action.getBoundingClientRect().height;
    alert.setAttribute('density', 'spacious');
    await alert.updateComplete;
    return {
      closeHeight: close.height,
      actionHeight,
      hiddenVisibility,
      sameTextPosition,
      sameHeight: initial.height === unchanged.height,
      sameIconWidth: icon.width === hiddenIcon.width,
      largerIcon: bounds('icon').width > icon.width,
      rtlAccent: initial.right - accent.right < 2,
      shadow,
    };
  });
  expect(metrics.closeHeight).toBeGreaterThanOrEqual(44);
  expect(metrics.actionHeight).toBeGreaterThanOrEqual(44);
  expect(metrics.hiddenVisibility).toBe('hidden');
  expect(metrics.sameTextPosition).toBe(true);
  expect(metrics.sameHeight).toBe(true);
  expect(metrics.sameIconWidth).toBe(true);
  expect(metrics.largerIcon).toBe(true);
  expect(metrics.rtlAccent).toBe(true);
  expect(metrics.shadow).not.toBe('none');
});
