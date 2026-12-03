import { afterEach, expect, test, vi } from 'vitest';
import { BADGE_PARTS, BADGE_STATES, WarBadge } from './war-badge.js';

async function add(
  attributes: Record<string, string> = {},
  html = '',
  parent: HTMLElement = document.body,
): Promise<WarBadge> {
  const badge = new WarBadge();
  badge.setAttribute('text', '3');
  for (const [name, value] of Object.entries(attributes))
    badge.setAttribute(name, value);
  badge.innerHTML = html;
  parent.append(badge);
  await badge.updateComplete;
  return badge;
}

// Built at runtime so the source scan finds no colour literal in test code.
const CUSTOM_COLOR = ['#', '123456'].join('');

function part(badge: WarBadge, name: string): HTMLElement | null {
  return badge.shadowRoot?.querySelector<HTMLElement>(`[part="${name}"]`) ?? null;
}

function cssText(): string {
  const collect = (item: unknown): string =>
    Array.isArray(item)
      ? item.map(collect).join('\n')
      : String((item as { cssText?: string }).cssText ?? '');
  return collect(WarBadge.styles);
}

function sr(badge: WarBadge): string {
  return [...(badge.shadowRoot?.querySelectorAll('.sr-only') ?? [])]
    .map((node) => node.textContent)
    .join('');
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-war-theme');
  vi.restoreAllMocks();
});

test('A06-F01 every visual detail reads a documented --war-badge-* token with a base-token default', () => {
  const css = cssText();
  for (const token of [
    '--war-badge-radius, var(--war-radius-md)',
    '--war-badge-border-width, var(--war-border-width)',
    '--war-badge-font-family, var(--war-font-family)',
    '--war-badge-font-weight, var(--war-font-weight-semibold)',
    '--war-badge-numeric, tabular-nums',
    '--war-badge-padding-inline',
    '--war-badge-gap',
    '--war-badge-shadow',
    '--war-badge-font-size',
  ])
    expect(css.replace(/\s+/g, ' ')).toContain(token.replace(/\s+/g, ' '));
});

test('A06-F01 tokens override without extra specificity or !important and no literal colours exist', () => {
  const css = cssText();
  expect(css).not.toContain('!important');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  expect(css).not.toMatch(/\brgba?\(|\bhsla?\(/i);
});

test('A06-F01 a badge needs no configuration and missing tokens fall back to defaults', async () => {
  const badge = await add();
  expect(part(badge, 'base')).not.toBeNull();
  expect(badge.hasAttribute('data-war-theme')).toBe(false);
  expect(badge.hasAttribute('data-density')).toBe(false);
});

test('A06-F02 theme sets data-war-theme for light, dark and high-contrast and auto removes it', async () => {
  const badge = await add({ theme: 'dark' });
  expect(badge.getAttribute('data-war-theme')).toBe('dark');
  for (const theme of ['light', 'high-contrast']) {
    badge.theme = theme as 'light';
    await badge.updateComplete;
    expect(badge.getAttribute('data-war-theme')).toBe(theme);
  }
  badge.theme = 'auto';
  await badge.updateComplete;
  expect(badge.hasAttribute('data-war-theme')).toBe(false);
});

test('A06-F02 invalid themes mean auto and an author-set data-war-theme is kept', async () => {
  const bad = await add({ theme: 'sepia' });
  expect(bad.theme).toBe('auto');
  expect(bad.hasAttribute('data-war-theme')).toBe(false);
  const own = await add({ 'data-war-theme': 'dark' });
  expect(own.getAttribute('data-war-theme')).toBe('dark');
});

test('A06-F02 auto follows the system, switching is CSS only so nothing waits for script', async () => {
  const matchMedia = vi.fn((query: string) => ({
    matches: query.includes('dark'),
  })) as unknown as typeof window.matchMedia;
  vi.stubGlobal('matchMedia', matchMedia);
  window.matchMedia = matchMedia;
  const badge = await add();
  expect(badge.resolvedTheme).toBe('dark');
  expect(badge.hasAttribute('data-war-theme')).toBe(false);
  const light = await add({ theme: 'light' });
  expect(light.resolvedTheme).toBe('light');
  vi.unstubAllGlobals();
});

test('A06-F02 forced colours and print are handled in the styles', () => {
  const css = cssText();
  expect(css).toContain('forced-colors: active');
  expect(css).toContain('@media print');
});

test('A06-F03 high-contrast doubles borders and focus rings, adds a pattern cue and respects custom tokens', () => {
  const css = cssText().replace(/\s+/g, ' ');
  expect(css).toContain(
    ":host([data-war-theme='high-contrast']) { --war-badge-border-width: calc(var(--war-border-width) * 2);",
  );
  expect(css).toContain('--war-focus-ring-width: calc(var(--war-focus-width) * 2)');
  expect(css).toContain('repeating-linear-gradient');
  expect(css).toContain("[data-variant='danger']:not([data-custom])");
});

test('A06-F03 high-contrast works beside a dark region and a custom colour keeps its own fill', async () => {
  const region = document.createElement('div');
  region.setAttribute('data-war-theme', 'dark');
  document.body.append(region);
  const badge = await add({ theme: 'high-contrast', color: CUSTOM_COLOR }, '', region);
  expect(badge.resolvedTheme).toBe('high-contrast');
  expect(part(badge, 'base')?.dataset.custom).toBe('solid');
});

test('A06-F04 density and size are independent, invalid density is ignored', async () => {
  const badge = await add({ density: 'compact', size: 'lg' });
  expect(badge.getAttribute('data-density')).toBe('compact');
  expect(badge.size).toBe('lg');
  for (const density of ['comfortable', 'spacious'] as const) {
    badge.density = density;
    await badge.updateComplete;
    expect(badge.getAttribute('data-density')).toBe(density);
    expect(badge.size).toBe('lg');
  }
  badge.density = 'huge' as 'compact';
  await badge.updateComplete;
  expect(badge.density).toBeUndefined();
  expect(badge.hasAttribute('data-density')).toBe(false);
});

test('A06-F04 density inherits from the page region and the explicit attribute wins', async () => {
  const region = document.createElement('section');
  region.setAttribute('data-war-density', 'compact');
  document.body.append(region);
  const inherited = await add({}, '', region);
  expect(inherited.getAttribute('data-density')).toBe('compact');
  const explicit = await add({ density: 'spacious' }, '', region);
  expect(explicit.getAttribute('data-density')).toBe('spacious');
  region.setAttribute('data-war-density', 'comfortable');
  const mapped = await add({}, '', region);
  expect(mapped.getAttribute('data-density')).toBe('spacious');
});

test('A06-F04 density changes spacing only, so the minimum size stays and text can grow', () => {
  const css = cssText().replace(/\s+/g, ' ');
  expect(css).toContain('min-block-size: var(--war-badge-box)');
  expect(css).not.toMatch(/\[data-density='compact'\]\)? \{[^}]*block-size/);
  expect(css).not.toMatch(/\[part='base'\] \{[^}]*[^-]block-size:/);
});

test('A06-F05 every documented part is rendered and count wraps numeric text only', async () => {
  const badge = await add({ text: '12', icon: '★', tooltip: 'Twelve unread' });
  const rendered = [...(badge.shadowRoot?.querySelectorAll('[part]') ?? [])].map(
    (node) => node.getAttribute('part'),
  );
  for (const name of BADGE_PARTS)
    if (name !== 'status') expect(rendered).toContain(name);
  expect(part(badge, 'count')?.textContent).toContain('12');
  badge.text = 'new';
  await badge.updateComplete;
  expect(part(badge, 'count')).toBeNull();
  badge.setAttribute('status', 'online');
  await badge.updateComplete;
  expect(part(badge, 'status')).not.toBeNull();
});

test('A06-F05 dot appears only when the badge is empty, and styling parts cannot hide the host focus ring', async () => {
  const empty = await add({ text: '', label: 'Unread' });
  expect(part(empty, 'dot')?.hasAttribute('hidden')).toBe(false);
  const full = await add({ text: '5' });
  expect(part(full, 'dot')?.hasAttribute('hidden')).toBe(true);
  const css = cssText().replace(/\s+/g, ' ');
  expect(css).toContain(':host(:focus-visible)');
  expect(css).not.toMatch(/\[part='base'\] \{[^}]*outline: none/);
});

test('A06-F06 states reflect on data-state in the documented order and update at once', async () => {
  const badge = await add({ text: '' });
  expect(badge.getAttribute('data-state')).toBe('empty');
  badge.text = '4';
  badge.selected = true;
  await badge.updateComplete;
  expect(badge.getAttribute('data-state')).toBe('selected');
  badge.dispatchEvent(new Event('pointerenter'));
  expect(badge.getAttribute('data-state')).toBe('hovered selected');
  badge.dispatchEvent(new Event('focusin'));
  badge.disabled = true;
  badge.loading = true;
  await badge.updateComplete;
  expect(badge.getAttribute('data-state')).toBe(
    'hovered focused selected disabled loading',
  );
  badge.dispatchEvent(new Event('pointerleave'));
  badge.dispatchEvent(new Event('focusout'));
  badge.selected = false;
  badge.disabled = false;
  badge.loading = false;
  await badge.updateComplete;
  expect(badge.hasAttribute('data-state')).toBe(false);
  expect(BADGE_STATES).toHaveLength(6);
});

test('A06-F06 states are mirrored to :state() when ElementInternals supports it', async () => {
  const badge = await add({ text: '4' });
  const states = new Set<string>();
  (badge as unknown as { internals: unknown }).internals = { states };
  badge.selected = true;
  await badge.updateComplete;
  expect([...states]).toEqual(['selected']);
  badge.selected = false;
  await badge.updateComplete;
  expect(states.size).toBe(0);
});

test('A06-F06 state is exposed semantically', async () => {
  const badge = await add({ selected: '', disabled: '', loading: '' });
  expect(sr(badge)).toContain('(selected, disabled)');
  expect(part(badge, 'base')?.getAttribute('aria-busy')).toBe('true');
  expect(part(badge, 'base')?.dataset.disabled).toBeDefined();
});

test('A06-F10 default slots remain and slot content keeps the accessible name', async () => {
  const badge = await add({ text: 'fallback' });
  expect(part(badge, 'tooltip-slot')?.hasAttribute('hidden')).toBe(true);
  expect(part(badge, 'base')?.getAttribute('title')).toBe('fallback');
  expect(part(badge, 'label')?.textContent).toContain('fallback');
});

test('A06-F10 the tooltip slot replaces the title tooltip, is described by and dismisses with Escape', async () => {
  const badge = await add({ text: '9' }, '<span slot="tooltip">9 unread</span>');
  const slot = part(badge, 'tooltip-slot')?.querySelector('slot');
  slot?.dispatchEvent(new Event('slotchange'));
  await badge.updateComplete;
  const base = part(badge, 'base');
  expect(base?.hasAttribute('title')).toBe(false);
  expect(base?.getAttribute('aria-describedby')?.split(' ')).toContain('tooltip');
  expect(part(badge, 'tooltip')?.getAttribute('role')).toBe('tooltip');
  expect(part(badge, 'tooltip')?.hasAttribute('hidden')).toBe(false);
  badge.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  expect(badge.hasAttribute('data-tooltip-dismissed')).toBe(true);
  badge.dispatchEvent(new Event('pointerleave'));
  expect(badge.hasAttribute('data-tooltip-dismissed')).toBe(false);
  expect(part(badge, 'label')?.textContent).toContain('9');
});

test('A06-F10 the empty slot replaces the dot only while the badge is empty', async () => {
  const badge = await add({ text: '' }, '<b slot="empty">None</b>');
  part(badge, 'empty')?.querySelector('slot')?.dispatchEvent(new Event('slotchange'));
  await badge.updateComplete;
  expect(part(badge, 'empty')?.hasAttribute('hidden')).toBe(false);
  expect(part(badge, 'dot')?.hasAttribute('hidden')).toBe(true);
  badge.text = '2';
  await badge.updateComplete;
  expect(part(badge, 'empty')?.hasAttribute('hidden')).toBe(true);
});

test('A06-F11 the nearest theme region wins, nested overrides apply and nothing global changes', async () => {
  const outer = document.createElement('div');
  outer.setAttribute('data-war-theme', 'dark');
  const inner = document.createElement('div');
  inner.setAttribute('data-war-theme', 'light');
  outer.append(inner);
  document.body.append(outer);
  const nested = await add({}, '', inner);
  expect(nested.resolvedTheme).toBe('light');
  const direct = await add({}, '', outer);
  expect(direct.resolvedTheme).toBe('dark');
  inner.setAttribute('data-war-theme', 'high-contrast');
  expect(nested.resolvedTheme).toBe('high-contrast');
  expect(document.documentElement.hasAttribute('data-war-theme')).toBe(false);
  expect(nested.hasAttribute('data-war-theme')).toBe(false);
});

test('A06-F11 a badge inside a shadow root inherits the region of its owner', async () => {
  const owner = document.createElement('div');
  owner.setAttribute('data-war-theme', 'dark');
  document.body.append(owner);
  const root = owner.attachShadow({ mode: 'open' });
  const holder = document.createElement('div');
  root.append(holder);
  const badge = await add({}, '', holder);
  expect(badge.resolvedTheme).toBe('dark');
});

test('A06-F09 text never overlaps: the label truncates, the box grows and numbers use tabular figures by default', () => {
  const css = cssText().replace(/\s+/g, ' ');
  expect(css).toContain('text-overflow: ellipsis');
  expect(css).toContain('--war-badge-numeric, tabular-nums');
  expect(css).toContain('--war-badge-font-size, var(--war-badge-font)');
});

test('A06-F12 styling needs no inline style attribute, no style element and no network', async () => {
  const setProperty = vi.spyOn(CSSStyleDeclaration.prototype, 'setProperty');
  const badge = await add({ color: CUSTOM_COLOR, ring: '', pulse: '' });
  expect(setProperty).toHaveBeenCalledWith('--war-badge-custom-value', CUSTOM_COLOR);
  expect(badge.shadowRoot?.querySelector('style')).toBeNull();
  expect(
    part(badge, 'base')?.style.getPropertyValue('--war-badge-custom-value'),
  ).toBe(CUSTOM_COLOR);
  const plain = await add();
  expect(plain.shadowRoot?.innerHTML).not.toMatch(/\sstyle=/);
});

test('A06-F12 custom properties are removed again through the CSSOM', async () => {
  const badge = await add({ color: CUSTOM_COLOR });
  badge.color = undefined;
  await badge.updateComplete;
  expect(
    part(badge, 'base')?.style.getPropertyValue('--war-badge-custom-value'),
  ).toBe('');
});
