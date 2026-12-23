import type { CSSResultGroup } from 'lit';
import { afterEach, expect, test, vi } from 'vitest';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  BUTTON_DENSITY_DELTAS,
  BUTTON_SIZE_TOKENS,
  WarButton,
  WarConfigProvider,
  type WarButtonDevWarning,
  type WarButtonNamedSize,
} from './exports.js';

function cssText(group: CSSResultGroup): string {
  if (Array.isArray(group)) return group.map((item) => cssText(item)).join('\n');
  if (group instanceof CSSStyleSheet)
    return Array.from(group.cssRules, (rule) => rule.cssText).join('\n');
  return group.cssText;
}

async function add(
  attrs: Record<string, string> = {},
  text = 'Save',
  parent: HTMLElement = document.body,
): Promise<WarButton> {
  const button = new WarButton();
  button.textContent = text;
  for (const [key, val] of Object.entries(attrs)) button.setAttribute(key, val);
  parent.append(button);
  await button.updateComplete;
  return button;
}

function base(button: WarButton): HTMLElement {
  const el = button.shadowRoot?.querySelector<HTMLElement>('[part=base]');
  if (!el) throw new Error('Missing [part=base]');
  return el;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('dir');
  WarButton.development = false;
  WarConfigProvider.reset();
  WarUIConfig.reset();
  vi.restoreAllMocks();
});

// BUTT-A02-F01: Size scale (xs, sm, md, lg, xl)
test('BUTT-A02-F01: size scale xs..xl increases strictly, defaults to md, and warns once on invalid size', async () => {
  const heights = (['xs', 'sm', 'md', 'lg', 'xl'] as const).map(
    (s) => BUTTON_SIZE_TOKENS[s].heightPx,
  );
  for (let i = 1; i < heights.length; i += 1) {
    expect(heights[i]).toBeGreaterThan(heights[i - 1]!);
  }

  const omitted = await add({}, 'Default');
  const explicitMd = await add({ size: 'md' }, 'Explicit');
  expect(base(omitted).dataset.size).toBe('md');
  expect(base(explicitMd).dataset.size).toBe('md');

  for (const s of ['xs', 'sm', 'md', 'lg', 'xl'] as const satisfies readonly WarButtonNamedSize[]) {
    const btn = await add({ size: s }, s.toUpperCase());
    expect(base(btn).dataset.size).toBe(s);
    const css = cssText(WarButton.styles);
    expect(css).toContain(`[part='base'][data-size='${s}']`);
    expect(css).toContain(BUTTON_SIZE_TOKENS[s].height);
  }

  WarButton.development = true;
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const warnings: WarButtonDevWarning[] = [];
  const invalid = await add({ size: 'mega' }, 'Bad');
  expect(base(invalid).dataset.size).toBe('md');
  expect(invalid.size).toBe('md');
  expect(warn).toHaveBeenCalledOnce();
  invalid.onDevWarning = (w) => warnings.push(w);
  invalid.size = 'huge' as unknown as WarButtonNamedSize;
  await invalid.updateComplete;
  expect(warnings.some((w) => w.code === 'invalid-size')).toBe(true);
});

// BUTT-A02-F02: Custom size via object or CSS variables
test('BUTT-A02-F02: custom size object maps to CSS custom properties and unitless numbers become px', async () => {
  const btn = await add({}, 'Custom');
  btn.size = {
    height: 72,
    paddingInline: '28px',
    fontSize: '1.25rem',
    iconSize: 24,
    gap: '12px',
  };
  await btn.updateComplete;
  expect(base(btn).style.getPropertyValue('--war-button-height')).toBe('72px');
  expect(base(btn).style.getPropertyValue('--war-button-padding-inline')).toBe('28px');
  expect(base(btn).style.getPropertyValue('--war-button-font-size')).toBe('1.25rem');
  expect(base(btn).style.getPropertyValue('--war-button-icon-size')).toBe('24px');
  expect(base(btn).style.getPropertyValue('--war-button-gap')).toBe('12px');
  expect(base(btn).hasAttribute('data-custom-size')).toBe(true);

  // Missing keys omit inline overrides so md tokens / inherited CSS vars apply
  btn.size = { height: 'calc(3rem + 8px)' };
  await btn.updateComplete;
  expect(base(btn).style.getPropertyValue('--war-button-height')).toBe('calc(3rem + 8px)');
  expect(base(btn).style.getPropertyValue('--war-button-padding-inline')).toBe('');

  // Negative values trigger dev warning
  WarButton.development = true;
  const warnings: WarButtonDevWarning[] = [];
  btn.onDevWarning = (w) => warnings.push(w);
  btn.size = { height: '-10px' };
  await btn.updateComplete;
  expect(warnings.some((w) => w.code === 'negative-size-value')).toBe(true);
});

// BUTT-A02-F03: Density modes
test('BUTT-A02-F03: density changes height/gap deltas cleanly and preserves font-size', async () => {
  expect(BUTTON_DENSITY_DELTAS.compact.heightDeltaPx).toBeLessThan(
    BUTTON_DENSITY_DELTAS.comfortable.heightDeltaPx,
  );
  expect(BUTTON_DENSITY_DELTAS.comfortable.heightDeltaPx).toBeLessThan(
    BUTTON_DENSITY_DELTAS.spacious.heightDeltaPx,
  );
  // Compact xs (28 - 4 = 24px) never falls below 24px minimum
  expect(
    BUTTON_SIZE_TOKENS.xs.heightPx + BUTTON_DENSITY_DELTAS.compact.heightDeltaPx,
  ).toBeGreaterThanOrEqual(24);

  const btn = await add();
  expect(base(btn).dataset.density).toBe('comfortable');
  for (const density of ['compact', 'comfortable', 'spacious'] as const) {
    btn.density = density;
    await btn.updateComplete;
    expect(base(btn).dataset.density).toBe(density);
  }
  const css = cssText(WarButton.styles);
  expect(css).not.toMatch(/\[data-density='compact'\]\s*{[^}]*font-size:/);
  expect(css).not.toMatch(/\[data-density='spacious'\]\s*{[^}]*font-size:/);
});

// BUTT-A02-F04: Shapes (default, square, rounded, pill)
test('BUTT-A02-F04: shape reflects square, rounded, pill and caps multi-line pill radius', async () => {
  const btn = await add();
  expect(base(btn).dataset.shape).toBe('default');
  for (const shape of ['square', 'rounded', 'pill'] as const) {
    btn.shape = shape;
    await btn.updateComplete;
    expect(base(btn).dataset.shape).toBe(shape);
    expect(btn.dataset.shape).toBe(shape);
  }
  const css = cssText(WarButton.styles);
  expect(css).toMatch(/\[data-shape='square'\]\s*{[^}]*border-radius:\s*0/);
  expect(css).toMatch(/\[data-shape='pill'\]\s*{[^}]*border-radius:\s*var\(--war-radius-full/);
  expect(css).toContain("[data-shape='pill'][data-overflow='wrap']");
});

// BUTT-A02-F05: Circle shape
test('BUTT-A02-F05: circle enforces 1:1 aspect ratio, hides text visually, warns on missing name or fullWidth', async () => {
  WarButton.development = true;
  const warnings: WarButtonDevWarning[] = [];
  const btn = await add({ shape: 'circle' }, '');
  btn.onDevWarning = (w) => warnings.push(w);
  await btn.updateComplete;
  // Re-trigger with fullWidth
  btn.fullWidth = true;
  await btn.updateComplete;
  expect(warnings.some((w) => w.code === 'circle-with-full-width')).toBe(true);
  expect(btn.hasAttribute('data-full-width')).toBe(false);
  expect(base(btn).hasAttribute('data-full-width')).toBe(false);

  const nameless = new WarButton();
  nameless.shape = 'circle';
  const namelessWarnings: WarButtonDevWarning[] = [];
  nameless.onDevWarning = (w) => namelessWarnings.push(w);
  document.body.append(nameless);
  await nameless.updateComplete;
  expect(
    namelessWarnings.some((w) => w.code === 'circle-missing-accessible-name'),
  ).toBe(true);

  const withText = await add({ shape: 'circle' }, 'Play');
  expect(
    withText.shadowRoot?.querySelector('[part=label]')?.hasAttribute('data-hidden'),
  ).toBe(true);
  const css = cssText(WarButton.styles);
  expect(css).toMatch(/\[data-shape='circle'\][^}]*inline-size:/);
  expect(css).toMatch(/\[data-shape='circle'\][^}]*block-size:/);
});

// BUTT-A02-F06: Proportional icon and spinner scaling
test('BUTT-A02-F06: iconSize overrides icon/spinner sizing token without changing button height', async () => {
  const btn = await add({ size: 'lg', 'start-icon': 'plus' }, 'Add');
  btn.iconSize = 28;
  await btn.updateComplete;
  expect(base(btn).style.getPropertyValue('--war-button-icon-size')).toBe('28px');
  expect(base(btn).style.getPropertyValue('--war-button-height')).toBe('');
  const css = cssText(WarButton.styles);
  expect(css).toMatch(/\[part='spinner'\]\s*{[^}]*--war-button-icon-size/);
  expect(css).toMatch(/\[part='intent-icon'\]\s*{[^}]*--war-button-icon-size/);
});

// BUTT-A02-F07: Full-width (block) layout
test('BUTT-A02-F07: fullWidth defaults to false and marks host and base full-width when enabled', async () => {
  const btn = await add();
  expect(btn.hasAttribute('data-full-width')).toBe(false);
  btn.fullWidth = true;
  await btn.updateComplete;
  expect(btn.hasAttribute('data-full-width')).toBe(true);
  expect(base(btn).hasAttribute('data-full-width')).toBe(true);
});

// BUTT-A02-F08 & F09: Fluid sizing in flex and grid containers
test('BUTT-A02-F08 & F09: fluid and selfAlign configure flex/grid rules while circle resists stretching', async () => {
  const btn = await add({ fluid: '', 'self-align': 'end' }, 'Grid Key');
  expect(btn.hasAttribute('data-fluid')).toBe(true);
  expect(btn.getAttribute('data-self-align')).toBe('end');

  btn.shape = 'circle';
  btn.label = 'Play';
  await btn.updateComplete;
  expect(btn.hasAttribute('data-fluid')).toBe(false);

  const css = cssText(WarButton.styles);
  expect(css).toContain('flex: 1 1 0');
  expect(css).toContain('place-self: stretch');
  expect(css).toContain('place-self: end');
  expect(css).toContain('place-self: center');
});

// BUTT-A02-F10: Fixed minWidth and maxWidth
test('BUTT-A02-F10: minWidth and maxWidth set CSS vars and warn when min > max', async () => {
  WarButton.development = true;
  const warnings: WarButtonDevWarning[] = [];
  const btn = await add({}, 'OK');
  btn.onDevWarning = (w) => warnings.push(w);
  btn.minWidth = 96;
  btn.maxWidth = '14rem';
  await btn.updateComplete;
  expect(base(btn).style.getPropertyValue('--war-button-min-width')).toBe('96px');
  expect(base(btn).style.getPropertyValue('--war-button-max-width')).toBe('14rem');
  expect(base(btn).hasAttribute('data-min-width')).toBe(true);

  btn.minWidth = '200px';
  btn.maxWidth = '120px';
  await btn.updateComplete;
  expect(warnings.some((w) => w.code === 'min-exceeds-max')).toBe(true);
});

// BUTT-A02-F11: Label truncation with ellipsis, tooltip & war-button-overflow-change
test('BUTT-A02-F11: ellipsis fires war-button-overflow-change once per state change and supports Escape-dismissible tooltip', async () => {
  const btn = await add(
    { overflow: 'ellipsis', 'truncate-tooltip': '' },
    'Very long folder name that truncates',
  );
  const labelEl = btn.shadowRoot!.querySelector<HTMLElement>('[part=label]')!;
  let sw = 240;
  const cw = 100;
  Object.defineProperty(labelEl, 'scrollWidth', { configurable: true, get: () => sw });
  Object.defineProperty(labelEl, 'clientWidth', { configurable: true, get: () => cw });

  const events: boolean[] = [];
  const cb = vi.fn();
  btn.onOverflowChange = cb;
  btn.addEventListener('war-button-overflow-change', (e) => {
    events.push((e as CustomEvent<{ truncated: boolean }>).detail.truncated);
  });

  // Trigger measurement
  btn.requestUpdate();
  await btn.updateComplete;
  await btn.updateComplete;
  expect(events).toEqual([true]);
  expect(cb).toHaveBeenCalledWith(true);

  // Re-trigger without state change -> should NOT fire again
  btn.requestUpdate();
  await btn.updateComplete;
  expect(events).toEqual([true]);

  const tip = btn.shadowRoot!.querySelector<HTMLElement>('[part=tooltip]')!;
  expect(tip.textContent).toBe('Very long folder name that truncates');
  expect(base(btn).getAttribute('aria-describedby')).toBe(tip.id);
  expect(tip.hidden).toBe(true);

  base(btn).dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  await btn.updateComplete;
  expect(tip.hidden).toBe(false);

  base(btn).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await btn.updateComplete;
  expect(tip.hidden).toBe(true);

  // Un-truncate
  sw = 80;
  btn.requestUpdate();
  await btn.updateComplete;
  await btn.updateComplete;
  expect(events).toEqual([true, false]);
  expect(base(btn).getAttribute('aria-describedby')).toBeNull();
});

// BUTT-A02-F12: Wrapping and multi-line labels
test('BUTT-A02-F12: wrap mode supports maxLines clamping, iconAlign, and textAlign', async () => {
  const btn = await add(
    {
      overflow: 'wrap',
      'max-lines': '2',
      'icon-align': 'top',
      'text-align': 'start',
    },
    'Einstellungen speichern und fortfahren',
  );
  expect(base(btn).dataset.overflow).toBe('wrap');
  expect(base(btn).dataset.maxLines).toBe('2');
  expect(base(btn).hasAttribute('data-clamped')).toBe(true);
  expect(base(btn).style.getPropertyValue('--_btn-max-lines')).toBe('2');
  expect(base(btn).dataset.iconAlign).toBe('top');
  expect(base(btn).dataset.textAlign).toBe('start');
});

// BUTT-A02-F13: Content alignment
test('BUTT-A02-F13: contentAlign maps logically and space-between tracks end slot', async () => {
  const btn = await add({ 'full-width': '', 'content-align': 'space-between' }, 'Account');
  expect(base(btn).dataset.contentAlign).toBe('space-between');
  expect(base(btn).hasAttribute('data-has-end')).toBe(false);

  const endIcon = document.createElement('span');
  endIcon.slot = 'end';
  endIcon.textContent = '›';
  btn.append(endIcon);
  await btn.updateComplete;
  await btn.updateComplete;
  expect(base(btn).hasAttribute('data-has-end')).toBe(true);
});

// BUTT-A02-F14: RTL and logical alignment
test('BUTT-A02-F14: RTL mirrors only directional icons when mirrorIconsInRtl is enabled', async () => {
  document.documentElement.setAttribute('dir', 'rtl');
  const directional = await add(
    { 'start-icon': 'arrow-right', 'mirror-icons-in-rtl': '' },
    'التالي',
  );
  expect(base(directional).dataset.dir).toBe('rtl');
  expect(base(directional).hasAttribute('data-mirror-rtl')).toBe(true);
  expect(
    directional.shadowRoot?.querySelector('[part=intent-icon]')?.hasAttribute('data-directional'),
  ).toBe(true);

  const checkmark = await add(
    { 'start-icon': 'check', 'mirror-icons-in-rtl': '' },
    'موافق',
  );
  expect(
    checkmark.shadowRoot?.querySelector('[part=intent-icon]')?.hasAttribute('data-directional'),
  ).toBe(false);

  const css = cssText(WarButton.styles);
  expect(css).not.toMatch(/\b(?:margin-left|margin-right|padding-left|padding-right)\b/);
});

// BUTT-A02-F15, F16, F17: Responsive viewport and container queries
test('BUTT-A02-F15..F17: responsive breakpoint maps emit mobile-first SSR CSS and container queries', async () => {
  const btn = await add({}, 'Hero CTA');
  btn.size = { base: 'sm', md: 'lg', xl: 'xl' };
  btn.fullWidth = { base: true, md: false };
  btn.shape = { base: 'rounded', md: 'pill' };
  btn.density = { base: 'compact', lg: 'comfortable' };
  btn.contentAlign = { base: 'space-between', md: 'center' };
  btn.overflow = { base: 'ellipsis', md: 'visible' };
  await btn.updateComplete;
  // A breakpoint map loads the responsive feature on demand.
  await btn.updateComplete;

  const styleEl = btn.shadowRoot?.querySelector('style');
  expect(styleEl).not.toBeNull();
  const css = styleEl!.textContent ?? '';
  expect(css).toContain('@media (min-width: 768px)');
  expect(css).toContain('@media (min-width: 1280px)');
  expect(css).toContain('--_btn-size-height: 2rem');
  expect(css).toContain('--_btn-size-height: 2.75rem');
  expect(css).toContain('--_btn-size-height: 3.25rem');

  // Container query mode with ancestor
  const card = document.createElement('div');
  card.style.containerType = 'inline-size';
  card.style.containerName = 'card';
  document.body.append(card);
  const cBtn = await add(
    { responsive: 'container', 'container-name': 'card' },
    'Card Action',
    card,
  );
  cBtn.size = { base: 'xs', md: 'lg' };
  await cBtn.updateComplete;
  const cCss = cBtn.shadowRoot?.querySelector('style')?.textContent ?? '';
  expect(cCss).toContain('@container card (min-width: 768px)');
  expect(cCss).toContain('@supports (container-type: inline-size)');

  // Container mode without container ancestor warns and falls back to viewport
  WarButton.development = true;
  const warnings: WarButtonDevWarning[] = [];
  const orphan = await add({ responsive: 'container' }, 'Orphan');
  orphan.onDevWarning = (w) => warnings.push(w);
  orphan.size = { base: 'sm', lg: 'xl' };
  await orphan.updateComplete;
  expect(warnings.some((w) => w.code === 'missing-container-ancestor')).toBe(true);
  expect(orphan.shadowRoot?.querySelector('style')?.textContent).toContain('@media (min-width: 1024px)');
});

// BUTT-A02-F18: hitArea touch target
test('BUTT-A02-F18: hitArea sets --_btn-hit-area and pointer mode without altering layout box', async () => {
  const btn = await add({ size: 'xs', density: 'compact', 'hit-area': 'aaa' }, 'X');
  expect(base(btn).style.getPropertyValue('--_btn-hit-area')).toBe('44px');
  expect(base(btn).dataset.hitArea).toBe('always');

  btn.hitArea = 'aa';
  btn.hitAreaPointer = 'coarse';
  await btn.updateComplete;
  expect(base(btn).style.getPropertyValue('--_btn-hit-area')).toBe('24px');
  expect(base(btn).dataset.hitArea).toBe('coarse');

  btn.hitArea = 36;
  await btn.updateComplete;
  expect(base(btn).style.getPropertyValue('--_btn-hit-area')).toBe('36px');
});

// BUTT-A02-F19: stableWidth
test('BUTT-A02-F19: stableWidth supports candidates (aria-hidden) and lock mode, ignored when fullWidth', async () => {
  const btn = await add({}, 'Save');
  btn.stableWidth = ['Save', 'Saving…', 'Saved ✓'];
  await btn.updateComplete;
  const labelEl = btn.shadowRoot!.querySelector('[part=label]')!;
  expect(labelEl.hasAttribute('data-stable-candidates')).toBe(true);
  const candidates = btn.shadowRoot!.querySelectorAll('[part=label-candidate]');
  expect(candidates.length).toBe(3);
  for (const cand of candidates) {
    expect(cand.getAttribute('aria-hidden')).toBe('true');
  }

  // Ignored when fullWidth
  btn.fullWidth = true;
  await btn.updateComplete;
  expect(btn.shadowRoot!.querySelectorAll('[part=label-candidate]').length).toBe(0);

  // Lock mode
  const lockBtn = await add({ 'stable-width': 'lock' }, 'Save');
  vi.spyOn(HTMLButtonElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width: 112,
  } as DOMRect);
  lockBtn.requestUpdate();
  await lockBtn.updateComplete;
  await lockBtn.updateComplete;
  expect(base(lockBtn).style.minInlineSize).toBe('112px');

  // Re-measures when size changes
  lockBtn.size = 'lg';
  await lockBtn.updateComplete;
  expect(base(lockBtn).dataset.size).toBe('lg');
});

// BUTT-A02-F20: WarConfigProvider cascading defaults
test('BUTT-A02-F20: WarConfigProvider merges per-prop outer -> inner -> explicit and notifies without remount', async () => {
  const outer = document.createElement('war-config-provider') as WarConfigProvider;
  outer.button = { density: 'comfortable', size: 'sm', hitArea: 'aa' };
  const inner = document.createElement('war-config-provider') as WarConfigProvider;
  inner.button = { density: 'compact', shape: 'pill' };
  outer.append(inner);
  document.body.append(outer);

  const nestedBtn = await add({}, 'Nested', inner);
  expect(base(nestedBtn).dataset.size).toBe('sm');
  expect(base(nestedBtn).dataset.density).toBe('compact');
  expect(base(nestedBtn).dataset.shape).toBe('pill');
  expect(base(nestedBtn).style.getPropertyValue('--_btn-hit-area')).toBe('24px');

  // Explicit prop overrides nearest provider
  nestedBtn.density = 'spacious';
  await nestedBtn.updateComplete;
  expect(base(nestedBtn).dataset.density).toBe('spacious');

  // Updating provider updates descendants without remounting
  const initialBase = base(nestedBtn);
  inner.button = { density: 'compact', shape: 'rounded' };
  await nestedBtn.updateComplete;
  expect(base(nestedBtn)).toBe(initialBase);
  expect(base(nestedBtn).dataset.shape).toBe('rounded');

  // Removing inner provider falls back to outer provider
  outer.append(nestedBtn);
  await nestedBtn.updateComplete;
  expect(base(nestedBtn).dataset.shape).toBe('default');

  // Global circle shape triggers warning
  WarButton.development = true;
  const warnings: WarButtonDevWarning[] = [];
  nestedBtn.onDevWarning = (w) => warnings.push(w);
  WarConfigProvider.button = { shape: 'circle' };
  await nestedBtn.updateComplete;
  expect(warnings.some((w) => w.code === 'provider-circle-shape')).toBe(true);
});
