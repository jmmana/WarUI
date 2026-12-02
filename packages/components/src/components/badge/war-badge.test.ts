import { afterEach, expect, test, vi } from 'vitest';
import {
  WarBadge,
  contrastRatio,
  isValidColor,
  isValidGradient,
} from './war-badge.js';

async function add(
  attributes: Record<string, string> = {},
  html = '',
): Promise<WarBadge> {
  const badge = new WarBadge();
  for (const [name, value] of Object.entries(attributes))
    badge.setAttribute(name, value);
  badge.innerHTML = html;
  document.body.append(badge);
  await badge.updateComplete;
  return badge;
}

function part<T extends HTMLElement = HTMLElement>(
  badge: WarBadge,
  name: string,
): T | null {
  return badge.shadowRoot?.querySelector<T>(`[part="${name}"]`) ?? null;
}

function sr(badge: WarBadge): string {
  return [...(badge.shadowRoot?.querySelectorAll('.sr-only') ?? [])]
    .map((node) => node.textContent)
    .join('');
}

/** CSS text of the component styles. */
function cssText(): string {
  const collect = (item: unknown): string =>
    Array.isArray(item)
      ? item.map(collect).join('\n')
      : String((item as { cssText?: string }).cssText ?? '');
  return collect(WarBadge.styles);
}

/** Builds colour inputs from parts so no colour literal appears in the source. */
const hex = (digits: string): string => `#${digits}`;
const fn = (name: string, args: string): string => `${name}(${args})`;

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test('F01 maps every colour variant to its token and falls back to neutral', async () => {
  const badge = await add({ text: '3' });
  expect(part(badge, 'base')?.dataset.variant).toBe('neutral');
  for (const variant of [
    'primary',
    'success',
    'warning',
    'danger',
    'info',
    'neutral',
  ]) {
    badge.variant = variant as WarBadge['variant'];
    await badge.updateComplete;
    expect(badge.getAttribute('variant')).toBe(variant);
    expect(part(badge, 'base')?.dataset.variant).toBe(variant);
  }
  badge.variant = 'mauve' as WarBadge['variant'];
  await badge.updateComplete;
  expect(badge.variant).toBe('neutral');
  expect(part(badge, 'base')?.dataset.variant).toBe('neutral');
  badge.variant = 42 as unknown as WarBadge['variant'];
  await badge.updateComplete;
  expect(badge.variant).toBe('neutral');
});

test('F01 uses only design tokens for the variant colours', () => {
  const css = cssText();
  expect(css).toContain("data-variant='danger'][data-appearance='filled']");
  expect(css).toContain('var(--war-color-on-danger)');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
});

test('F02 supports keyword sizes, custom pixels and falls back to md', async () => {
  const badge = await add({ text: '1' });
  expect(badge.size).toBe('md');
  for (const size of ['sm', 'md', 'lg']) {
    badge.size = size;
    await badge.updateComplete;
    expect(badge.getAttribute('size')).toBe(size);
    expect(part(badge, 'base')?.hasAttribute('data-custom-size')).toBe(false);
  }
  badge.size = '28px';
  await badge.updateComplete;
  const base = part(badge, 'base');
  expect(base?.hasAttribute('data-custom-size')).toBe(true);
  expect(base?.style.getPropertyValue('--war-badge-custom-size')).toBe('28px');
  badge.size = '2';
  await badge.updateComplete;
  expect(
    part(badge, 'base')?.style.getPropertyValue('--war-badge-custom-size'),
  ).toBe('8px');
  badge.size = '9000';
  await badge.updateComplete;
  expect(
    part(badge, 'base')?.style.getPropertyValue('--war-badge-custom-size'),
  ).toBe('96px');
  badge.size = 'huge';
  await badge.updateComplete;
  expect(badge.size).toBe('md');
});

test('F03 offers filled, outlined and soft appearances', async () => {
  const badge = await add({ text: 'New' });
  expect(part(badge, 'base')?.dataset.appearance).toBe('filled');
  for (const appearance of ['outlined', 'soft', 'filled']) {
    badge.appearance = appearance as WarBadge['appearance'];
    await badge.updateComplete;
    expect(part(badge, 'base')?.dataset.appearance).toBe(appearance);
  }
  badge.appearance = 'glass' as WarBadge['appearance'];
  await badge.updateComplete;
  expect(badge.appearance).toBe('filled');
  const css = cssText();
  expect(css).toContain("[data-appearance='soft']");
  expect(css).toContain('var(--war-color-info-container)');
});

test('F04 supports circle, rounded and pill shapes that grow with text', async () => {
  const badge = await add({ text: '7' });
  expect(badge.shape).toBe('pill');
  for (const shape of ['circle', 'rounded', 'pill']) {
    badge.shape = shape as WarBadge['shape'];
    await badge.updateComplete;
    expect(part(badge, 'base')?.dataset.shape).toBe(shape);
  }
  badge.shape = 'star' as WarBadge['shape'];
  await badge.updateComplete;
  expect(badge.shape).toBe('pill');
  badge.text = 'A very long badge text that keeps growing';
  await badge.updateComplete;
  expect(part(badge, 'label')?.textContent).toContain('very long');
  const css = cssText();
  expect(css).toContain('min-inline-size: var(--war-badge-box)');
  expect(css).not.toMatch(/padding-left|margin-left|border-top-left/);
});

test('F05 maps statuses to colour, glyph and text', async () => {
  const expected = {
    online: 'success',
    busy: 'danger',
    away: 'warning',
    error: 'danger',
    offline: 'neutral',
  };
  for (const [status, tone] of Object.entries(expected)) {
    const badge = await add({ status });
    expect(part(badge, 'base')?.dataset.variant).toBe(tone);
    expect(part(badge, 'status')?.textContent?.trim()).not.toBe('');
    expect(part(badge, 'status')?.getAttribute('aria-hidden')).toBe('true');
    expect(part(badge, 'label')?.textContent).toContain(status);
    badge.remove();
  }
});

test('F05 keeps the status as text when custom text is shown and ignores unknown status', async () => {
  const badge = await add({ status: 'busy', text: 'In a meeting' });
  expect(sr(badge)).toBe('busy: ');
  const unknown = await add({ status: 'lunar', text: 'x', variant: 'info' });
  expect(unknown.status).toBeUndefined();
  expect(part(unknown, 'status')).toBeNull();
  expect(part(unknown, 'base')?.dataset.variant).toBe('info');
});

test('F06 pulses a limited number of times and never loops forever', async () => {
  const badge = await add({ text: '1' });
  expect(part(badge, 'base')?.hasAttribute('data-pulse')).toBe(false);
  badge.pulse = true;
  await badge.updateComplete;
  const base = part(badge, 'base');
  expect(base?.hasAttribute('data-pulse')).toBe(true);
  expect(base?.style.getPropertyValue('--war-badge-pulse-count')).toBe('3');
  badge.pulseCount = 500;
  await badge.updateComplete;
  expect(badge.pulseCount).toBe(10);
  badge.pulseCount = Number.NaN;
  await badge.updateComplete;
  expect(badge.pulseCount).toBe(3);
  const css = cssText();
  expect(css).not.toContain('infinite');
  expect(css).toContain('var(--war-badge-pulse-duration');
  expect(css).toContain('prefers-reduced-motion: reduce');
  expect(css).toContain('@media print');
});

test('F07 draws a ring with a token width and an optional validated colour', async () => {
  const badge = await add({ text: '1' });
  expect(part(badge, 'base')?.hasAttribute('data-ring')).toBe(false);
  badge.ring = true;
  const ringValue = fn('rgb', '10, 20, 30');
  badge.ringColor = ringValue;
  await badge.updateComplete;
  const base = part(badge, 'base');
  expect(base?.hasAttribute('data-ring')).toBe(true);
  expect(base?.style.getPropertyValue('--war-badge-ring-custom')).toBe(
    ringValue,
  );
  badge.ringColor = 'red; background: url(x)';
  await badge.updateComplete;
  expect(
    part(badge, 'base')?.style.getPropertyValue('--war-badge-ring-custom'),
  ).toBe('');
  expect(cssText()).toContain('--war-border-width) * 2');
});

test('F08 accepts custom colours and gradients and rejects invalid values', async () => {
  const gradientOf = (...stops: string[]): string =>
    fn('linear-gradient', `90deg, ${stops.join(', ')}`);
  expect(isValidColor(hex('fff'))).toBe(true);
  expect(isValidColor(hex('12345'))).toBe(false);
  expect(isValidColor(fn('rgb', '1, 2, 3'))).toBe(true);
  expect(isValidColor(`${hex('fff')}; display: none`)).toBe(false);
  expect(isValidColor('url(javascript:alert(1))')).toBe(false);
  expect(isValidColor(12)).toBe(false);
  expect(isValidGradient(gradientOf(hex('111'), hex('eee')))).toBe(true);
  expect(isValidGradient(gradientOf(hex('111')).slice(0, -1))).toBe(false);
  expect(isValidGradient(fn('linear-gradient', 'url(x), 1'))).toBe(false);
  const badge = await add({
    text: 'Pro',
    color: hex('0044cc'),
    foreground: hex('fff'),
  });
  const base = part(badge, 'base');
  expect(base?.dataset.custom).toBe('solid');
  expect(base?.style.getPropertyValue('--war-badge-custom-value')).toBe(
    hex('0044cc'),
  );
  badge.color = gradientOf(hex('003366'), hex('0044cc'));
  await badge.updateComplete;
  expect(part(badge, 'base')?.dataset.custom).toBe('gradient');
  badge.color = 'not a colour';
  await badge.updateComplete;
  expect(part(badge, 'base')?.hasAttribute('data-custom')).toBe(false);
});

test('F08 flags custom colours with low contrast', async () => {
  const white = hex('ffffff');
  expect(contrastRatio(hex('000'), hex('fff'))).toBeCloseTo(21, 0);
  const bad = await add({ text: 'x', color: hex('eeeeee'), foreground: white });
  expect(bad.hasAttribute('data-contrast-warning')).toBe(true);
  const good = await add({ text: 'x', color: hex('003366'), foreground: white });
  expect(good.hasAttribute('data-contrast-warning')).toBe(false);
  const gradient = await add({
    text: 'x',
    color: fn('linear-gradient', `90deg, ${hex('003366')}, ${hex('f0f0f0')}`),
    foreground: white,
  });
  expect(gradient.hasAttribute('data-contrast-warning')).toBe(true);
  bad.foreground = hex('000000');
  await bad.updateComplete;
  expect(bad.hasAttribute('data-contrast-warning')).toBe(false);
});

test('F09 clamps the elevation to the token scale', async () => {
  const badge = await add({ text: '1' });
  expect(part(badge, 'base')?.dataset.elevation).toBe('0');
  for (const level of [1, 2]) {
    badge.elevation = level;
    await badge.updateComplete;
    expect(part(badge, 'base')?.dataset.elevation).toBe(String(level));
  }
  badge.elevation = 9;
  await badge.updateComplete;
  expect(badge.elevation).toBe(2);
  badge.elevation = -3;
  await badge.updateComplete;
  expect(badge.elevation).toBe(0);
  badge.elevation = Number.NaN;
  await badge.updateComplete;
  expect(badge.elevation).toBe(0);
  const css = cssText();
  expect(css).toContain('var(--war-elevation-sm)');
  expect(css).toContain('var(--war-elevation-md)');
});

test('F10 shows icon and text together, hides the icon from assistive tools and collapses a missing icon', async () => {
  const badge = await add({ text: 'Starred', icon: '★' });
  const icon = part(badge, 'icon');
  expect(icon?.hasAttribute('hidden')).toBe(false);
  expect(icon?.getAttribute('aria-hidden')).toBe('true');
  expect(icon?.textContent).toContain('★');
  expect(part(badge, 'label')?.textContent).toContain('Starred');
  const plain = await add({ text: 'Plain' });
  expect(part(plain, 'icon')?.hasAttribute('hidden')).toBe(true);
  const css = cssText();
  expect(css).toContain('gap: var(--war-space-xs)');
  expect(css).toContain('text-overflow: ellipsis');
});

test('F10 accepts slotted text and icon', async () => {
  const badge = await add({}, '<b slot="icon">★</b>Hello');
  const slot = badge.shadowRoot?.querySelector('slot:not([name])');
  slot?.dispatchEvent(new Event('slotchange'));
  badge.shadowRoot
    ?.querySelector('slot[name="icon"]')
    ?.dispatchEvent(new Event('slotchange'));
  await badge.updateComplete;
  expect(badge.shadowRoot?.querySelector('slot[name="icon"]')).not.toBeNull();
  expect(badge.querySelector('[slot="icon"]')?.textContent).toBe('★');
});

test('F11 pins the badge to a corner with logical placement', async () => {
  const badge = await add({ text: 'New', ribbon: 'top-end' });
  expect(badge.getAttribute('ribbon')).toBe('top-end');
  expect(badge.ribbonStyle).toBe('ribbon');
  badge.ribbonStyle = 'corner';
  await badge.updateComplete;
  expect(badge.getAttribute('ribbon-style')).toBe('corner');
  badge.ribbonStyle = 'flag' as WarBadge['ribbonStyle'];
  badge.ribbon = 'middle' as WarBadge['ribbon'];
  await badge.updateComplete;
  expect(badge.ribbonStyle).toBe('ribbon');
  expect(badge.ribbon).toBeUndefined();
  const css = cssText();
  expect(css).toContain('inset-inline-end');
  expect(css).not.toMatch(/\b(?:left|right):/);
});

test('F12 keeps a visually minimal badge in the accessibility tree through its label', async () => {
  const dot = await add({ label: '3 unread messages', shape: 'circle' });
  expect(sr(dot)).toBe('3 unread messages');
  expect(part(dot, 'base')?.getAttribute('role')).toBeNull();
  const counted = await add({ text: '3', label: '3 unread messages' });
  expect(sr(counted)).toBe('3 unread messages');
  expect(part(counted, 'label')?.getAttribute('aria-hidden')).toBe('true');
  const same = await add({ text: 'New', label: 'New' });
  expect(sr(same)).toBe('');
  expect(part(same, 'label')?.hasAttribute('aria-hidden')).toBe(false);
});

test('F12 handles empty labels, warns without any text and announces only when live', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  WarBadge.development = true;
  try {
    const empty = await add({ label: '   ' });
    expect(sr(empty)).toBe('');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('needs a label'),
    );
  } finally {
    WarBadge.development = false;
  }
  const live = await add({ text: '5', live: '' });
  expect(part(live, 'base')?.getAttribute('role')).toBe('status');
  live.hidden = true;
  await live.updateComplete;
  expect(live.hasAttribute('hidden')).toBe(true);
});

test('registers war-badge', () => {
  expect(customElements.get('war-badge')).toBe(WarBadge);
});
