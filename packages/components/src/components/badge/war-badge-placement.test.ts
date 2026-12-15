import { afterEach, expect, test, vi } from 'vitest';
import { WarBadge } from './full.js';
import { flipAxes, parseOffset } from './war-badge.js';

async function add(
  attributes: Record<string, string> = {},
  parent: HTMLElement = document.body,
): Promise<WarBadge> {
  const badge = new WarBadge();
  badge.setAttribute('text', '3');
  for (const [name, value] of Object.entries(attributes))
    badge.setAttribute(name, value);
  parent.append(badge);
  await badge.updateComplete;
  return badge;
}

function cssText(): string {
  const collect = (item: unknown): string =>
    Array.isArray(item)
      ? item.map(collect).join('\n')
      : String((item as { cssText?: string }).cssText ?? '');
  return collect(WarBadge.styles);
}

const frame = (): Promise<void> =>
  new Promise((resolve) => requestAnimationFrame(() => resolve()));

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test('A02-F01 placement accepts the four corners, reflects and ignores invalid values', async () => {
  for (const corner of ['top-start', 'top-end', 'bottom-start', 'bottom-end']) {
    const badge = await add({ placement: corner });
    expect(badge.placement).toBe(corner);
    expect(badge.getAttribute('placement')).toBe(corner);
  }
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  WarBadge.development = true;
  const bad = await add({ placement: 'middle' });
  WarBadge.development = false;
  expect(bad.placement).toBeUndefined();
  expect(bad.hasAttribute('placement')).toBe(false);
  expect(warn).toHaveBeenCalled();
  const css = cssText();
  expect(css).toContain("placement^='top'");
  expect(css).toContain('inset-inline-end: calc(');
  expect(css).not.toMatch(/(?<!safe-area-)inset-(left|right)|margin-(left|right)/);
});

test('A02-F01 placement offsets overhang by half the badge box and is ignored under ribbon', async () => {
  const css = cssText();
  expect(css).toContain('var(--war-badge-box) / -2');
  const ribbon = await add({ placement: 'top-end', ribbon: 'top-start' });
  expect(css).toContain(':not([ribbon])');
  expect(ribbon.hasAttribute('data-contained')).toBe(false);
});

test('A02-F02 overlap switches to the circular arc token and falls back to rectangular', async () => {
  const badge = await add({ placement: 'top-end', overlap: 'circular' });
  expect(badge.overlap).toBe('circular');
  expect(cssText()).toContain('var(--war-badge-overlap, 14.64%)');
  badge.overlap = 'oval' as WarBadge['overlap'];
  await badge.updateComplete;
  expect(badge.overlap).toBe('rectangular');
  expect(badge.getAttribute('overlap')).toBe('rectangular');
});

test('A02-F03 standalone badge is an inline pill with token spacing and no anchoring', async () => {
  const badge = await add({ standalone: '', placement: 'top-end' });
  expect(badge.standalone).toBe(true);
  expect(badge.hasAttribute('data-contained')).toBe(false);
  const css = cssText();
  expect(css).toContain('margin-inline: var(--war-space-xs)');
  expect(css).toContain(':not([standalone])');
});

test('A02-F04 a placed badge lets clicks reach its host unless host is static', async () => {
  const button = document.createElement('button');
  button.style.position = 'relative';
  document.body.append(button);
  const badge = await add({ placement: 'top-end' }, button);
  expect(badge.host).toBe('interactive');
  expect(cssText()).toContain("[host='interactive']");
  expect(cssText()).toMatch(/pointer-events: none/);
  const onClick = vi.fn();
  button.addEventListener('click', onClick);
  button.click();
  expect(onClick).toHaveBeenCalledOnce();
  badge.host = 'static';
  await badge.updateComplete;
  expect(badge.getAttribute('host')).toBe('static');
  badge.host = 'other' as WarBadge['host'];
  await badge.updateComplete;
  expect(badge.host).toBe('interactive');
  expect(cssText()).not.toContain('outline: none');
});

test('A02-F05 bordered draws a ring in the ring token colour, also in print', async () => {
  const badge = await add({ placement: 'bottom-end', bordered: '' });
  const base = badge.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
  expect(base?.hasAttribute('data-ring')).toBe(true);
  expect(base?.hasAttribute('data-bordered')).toBe(true);
  const css = cssText();
  expect(css).toContain('--war-badge-ring-color, var(--war-color-surface)');
  expect(css).toMatch(/@media print[\s\S]*data-bordered/);
  badge.bordered = false;
  await badge.updateComplete;
  expect(base?.hasAttribute('data-ring')).toBe(false);
});

test('A02-F06 inline aligns the badge after a label with a token gap and lets it shrink', async () => {
  const tab = document.createElement('div');
  tab.style.display = 'flex';
  document.body.append(tab);
  const badge = await add({ inline: '', placement: 'top-end' }, tab);
  expect(badge.inline).toBe(true);
  const css = cssText();
  expect(css).toContain('margin-inline-start: var(--war-space-sm)');
  expect(css).toContain('flex: 0 1 auto');
  expect(badge.hasAttribute('data-contained')).toBe(false);
});

test('A02-F07 offsets accept px and percent, clamp, and reject invalid input', async () => {
  expect(parseOffset('8')).toBe('8px');
  expect(parseOffset(-4)).toBe('-4px');
  expect(parseOffset('25%')).toBe('25%');
  expect(parseOffset('99999')).toBe('1000px');
  expect(parseOffset('-9999%')).toBe('-200%');
  for (const bad of ['', 'abc', '1em', '1;margin:0', undefined, NaN, null])
    expect(parseOffset(bad)).toBeUndefined();
  const badge = await add({
    placement: 'top-end',
    'offset-x': '25%',
    'offset-y': '-6',
  });
  expect(badge.style.getPropertyValue('--war-badge-offset-x')).toBe('25%');
  expect(badge.style.getPropertyValue('--war-badge-offset-y')).toBe('-6px');
  badge.setAttribute('offset-x', 'huge');
  await badge.updateComplete;
  expect(badge.offsetX).toBeUndefined();
  expect(badge.style.getPropertyValue('--war-badge-offset-x')).toBe('');
});

test('A02-F08 flipAxes moves the badge inside only on the axes that would leave the viewport', () => {
  const viewport = { width: 400, height: 300 };
  const size = { width: 20, height: 20 };
  const anchor = { left: 300, right: 395, top: 5, bottom: 60 };
  expect(flipAxes(anchor, size, viewport, 'top-end', false)).toEqual({
    x: true,
    y: true,
  });
  expect(flipAxes(anchor, size, viewport, 'bottom-start', false)).toEqual({
    x: false,
    y: false,
  });
  // In RTL the end side is the physical left edge.
  expect(flipAxes(anchor, size, viewport, 'top-end', true).x).toBe(false);
  expect(
    flipAxes(
      { left: 2, right: 395, top: 100, bottom: 295 },
      size,
      viewport,
      'bottom-start',
      true,
    ),
  ).toEqual({ x: true, y: true });
});

test('A02-F08 auto-flip sets and clears the flip attributes on resize and cleans up', async () => {
  const host = document.createElement('div');
  host.style.position = 'relative';
  document.body.append(host);
  const hostRect = vi
    .spyOn(host, 'getBoundingClientRect')
    .mockReturnValue({ left: 0, right: 50, top: 100, bottom: 150 } as DOMRect);
  vi.spyOn(WarBadge.prototype, 'getBoundingClientRect').mockReturnValue({
    width: 20,
    height: 20,
  } as DOMRect);
  const badge = await add({ placement: 'top-start', 'auto-flip': '' }, host);
  expect(badge.hasAttribute('data-flip-x')).toBe(true);
  expect(badge.hasAttribute('data-flip-y')).toBe(false);
  hostRect.mockReturnValue({
    left: 100,
    right: 150,
    top: 100,
    bottom: 150,
  } as DOMRect);
  window.dispatchEvent(new Event('resize'));
  await frame();
  expect(badge.hasAttribute('data-flip-x')).toBe(false);
  badge.autoFlip = false;
  await badge.updateComplete;
  const remove = vi.spyOn(window, 'removeEventListener');
  badge.remove();
  expect(remove).not.toHaveBeenCalledWith('resize', expect.anything());
});

test('A02-F08 auto-flip listeners are removed on disconnect', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const badge = await add({ placement: 'top-end', 'auto-flip': '' }, host);
  const remove = vi.spyOn(window, 'removeEventListener');
  badge.remove();
  expect(remove).toHaveBeenCalledWith('resize', expect.anything());
});

test('A02-F09 secondary stacks inward along the block axis', async () => {
  const badge = await add({ placement: 'top-end', secondary: '' });
  expect(badge.secondary).toBe(true);
  expect(cssText()).toContain(
    '--war-badge-stack: calc(var(--war-badge-box) + var(--war-space-xs))',
  );
  expect(cssText()).toContain('var(--war-badge-offset-y, 0px) +');
});

test('A02-F10 z-index is a validated integer that defaults to the layer token', async () => {
  expect(cssText()).toContain('var(--war-badge-z-index, var(--war-z-base))');
  const badge = await add({ placement: 'top-end', 'z-index': '7' });
  expect(badge.style.getPropertyValue('--war-badge-z-index')).toBe('7');
  badge.setAttribute('z-index', '99999');
  await badge.updateComplete;
  expect(badge.zIndex).toBe(1000);
  badge.setAttribute('z-index', 'abc');
  await badge.updateComplete;
  expect(badge.zIndex).toBeUndefined();
  expect(badge.style.getPropertyValue('--war-badge-z-index')).toBe('');
});

test('A02-F11 an overflow-hidden ancestor moves the badge inside unless clip is set', async () => {
  const host = document.createElement('div');
  host.style.position = 'relative';
  host.style.overflow = 'hidden';
  document.body.append(host);
  const badge = await add({ placement: 'top-end' }, host);
  expect(badge.hasAttribute('data-contained')).toBe(true);
  badge.clip = true;
  await badge.updateComplete;
  expect(badge.hasAttribute('data-contained')).toBe(false);
  host.style.overflow = 'visible';
  badge.clip = false;
  await badge.updateComplete;
  expect(badge.hasAttribute('data-contained')).toBe(false);
});

test('A02-F12 fixed pins to a viewport corner with safe-area insets and ignores invalid values', async () => {
  const badge = await add({ fixed: 'bottom-end' });
  expect(badge.fixed).toBe('bottom-end');
  const css = cssText();
  expect(css).toContain('position: fixed');
  expect(css).toContain('env(safe-area-inset-bottom, 0px)');
  expect(css).toContain('env(safe-area-inset-left, 0px)');
  badge.fixed = 'center' as WarBadge['fixed'];
  await badge.updateComplete;
  expect(badge.fixed).toBeUndefined();
  expect(badge.hasAttribute('fixed')).toBe(false);
});

test('A02 placed badges keep their text available to assistive technology', async () => {
  const badge = await add({ placement: 'top-end', label: '3 unread messages' });
  expect(badge.shadowRoot?.querySelector('.sr-only')?.textContent).toBe(
    '3 unread messages',
  );
  expect(badge.hasAttribute('tabindex')).toBe(false);
});
