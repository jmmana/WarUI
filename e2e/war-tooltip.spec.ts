import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/e2e/fixtures/war-element.html');
  await page.evaluate(async () => {
    await customElements.whenDefined('war-tooltip');
    document.body.replaceChildren();
  });
});

test('WarTooltip hover remains open across the pointer gap and Escape preserves focus', async ({
  page,
}) => {
  await page.evaluate(() => {
    document.body.innerHTML =
      '<div style="margin:130px"><war-tooltip content="Save the current plan" open-delay="10" close-delay="120"><button>Save</button></war-tooltip></div>';
  });
  const trigger = page.getByRole('button', { name: 'Save' });
  await expect(trigger).toHaveAccessibleDescription('Save the current plan');
  await trigger.hover();
  const tip = page.getByRole('tooltip');
  await expect(tip).toBeVisible();
  const anchor = (await trigger.boundingBox())!;
  const panel = (await tip.boundingBox())!;
  await page.mouse.move(
    anchor.x + anchor.width / 2,
    (anchor.y + panel.y + panel.height) / 2,
  );
  await page.waitForTimeout(160);
  await page.mouse.move(panel.x + panel.width / 2, panel.y + panel.height / 2);
  await expect(tip).toBeVisible();
  await trigger.focus();
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('WarTooltip follows an external anchor through a position-only transform', async ({
  page,
}) => {
  await page.evaluate(() => {
    document.body.innerHTML =
      '<button id="anchor" style="margin:120px">External</button><war-tooltip target="#anchor" trigger="manual" open content="External hint"></war-tooltip>';
  });
  const tip = page.getByRole('tooltip');
  const button = page.getByRole('button', { name: 'External' });
  await expect(tip).toBeVisible();
  const before = (await tip.boundingBox())!;
  await button.evaluate((element) => {
    element.style.transform = 'translateX(85px)';
  });
  await expect
    .poll(async () => (await tip.boundingBox())?.x)
    .toBeCloseTo(before.x + 85, 0);
  await button.evaluate((element) => element.remove());
  await expect(tip).toBeHidden();
});

test.describe('touchscreen', () => {
  test.use({ hasTouch: true });

  test('WarTooltip reveals a hint on one touch tap and preserves the button action', async ({
    page,
  }) => {
    await page.evaluate(() => {
      document.body.innerHTML =
        '<war-tooltip content="Save the current plan"><button style="margin:120px">Save</button></war-tooltip><button>Outside</button><output>0</output>';
      const output = document.querySelector('output')!;
      document
        .querySelector('war-tooltip > button')
        ?.addEventListener('click', () => {
          output.textContent = String(Number(output.textContent) + 1);
        });
    });
    const trigger = page.getByRole('button', { name: 'Save' });
    await expect(trigger).toHaveAccessibleDescription('Save the current plan');
    await trigger.tap();
    await expect(page.locator('output')).toHaveText('1');
    await expect(page.getByRole('tooltip')).toBeVisible();
    await page.getByRole('button', { name: 'Outside' }).tap();
    await expect(page.getByRole('tooltip')).toBeHidden();
  });
});
