import { contrastRatio, palettes, themes } from '@warlockcode/warui-themes';
import type { CSSResultGroup } from 'lit';
import { afterEach, expect, test, vi } from 'vitest';
import {
  BUILTIN_BUTTON_INTENTS,
  WarButton,
  closeRegisteredIntents,
  deriveIntentPalette,
  evaluateGradientContrast,
  registerIntent,
  type WarButtonContrastWarning,
  type WarButtonDevWarning,
  type WarButtonVisualVariant,
} from './exports.js';
import { formatRgbHex } from './button-colors.js';
import './full.js';

function cssText(group: CSSResultGroup): string {
  if (Array.isArray(group))
    return group.map((item) => cssText(item)).join('\n');
  if (group instanceof CSSStyleSheet)
    return Array.from(group.cssRules, (rule) => rule.cssText).join('\n');
  return group.cssText;
}

async function add(
  attrs: Record<string, string> = {},
  text = 'Save',
): Promise<WarButton> {
  const button = new WarButton();
  button.textContent = text;
  for (const [k, v] of Object.entries(attrs)) button.setAttribute(k, v);
  document.body.append(button);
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
  document.documentElement.removeAttribute('data-war-theme');
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.classList.remove('dark');
  WarButton.development = false;
  closeRegisteredIntents();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

// BUTT-A01-F01: Default Solid Primary Button
test('BUTT-A01-F01: omitted variant and intent resolve to solid and primary with native button semantics', async () => {
  const button = await add({}, 'Save');
  expect(button.resolvedVariant).toBe('solid');
  expect(button.resolvedIntent).toBe('primary');
  expect(base(button).localName).toBe('button');
  expect(base(button).getAttribute('type')).toBe('button');
  expect(base(button).dataset.variant).toBe('solid');
  expect(base(button).dataset.intent).toBe('primary');

  const click = vi.fn();
  button.addEventListener('war-click', click);
  button.click();
  expect(click).toHaveBeenCalledOnce();

  button.disabled = true;
  await button.updateComplete;
  button.click();
  expect(click).toHaveBeenCalledOnce();
});

// BUTT-A01-F01 & F08 & F20: Contrast of all 7 built-in intents in light and dark themes
test('BUTT-A01-F08 & F20: all seven built-in intents meet 4.5:1 solid contrast in light and dark themes', () => {
  for (const themeName of ['light', 'dark'] as const) {
    const palette = themes[themeName];
    for (const intent of BUILTIN_BUTTON_INTENTS) {
      const bg = palette[intent];
      const fg = palette[`on-${intent}`];
      const ratio = contrastRatio(fg, bg) ?? 0;
      expect(ratio, `${themeName} ${intent}`).toBeGreaterThanOrEqual(4.5);
    }
    expect(palette.secondary).not.toBe(palette.neutral);
  }
});

// BUTT-A01-F02, F03, F04, F09: Orthogonal 7x7 Variant x Intent Matrix
test('BUTT-A01-F09: every variant x intent pair resolves cleanly without undefined tokens', async () => {
  const variants: readonly WarButtonVisualVariant[] = [
    'solid',
    'tonal',
    'outlined',
    'ghost',
    'link',
    'elevated',
    'gradient',
  ];
  for (const variant of variants) {
    for (const intent of BUILTIN_BUTTON_INTENTS) {
      const button = await add({ variant, intent }, `${variant} ${intent}`);
      expect(button.resolvedVariant).toBe(variant);
      expect(button.resolvedIntent).toBe(intent);
      expect(base(button).dataset.variant).toBe(variant);
      expect(base(button).dataset.intent).toBe(intent);
      button.remove();
    }
  }
});

// BUTT-A01-F03 & F04: Shared box model parity and minimum target size
test('BUTT-A01-F03 & F04: CSS enforces identical box model across variants and >=24px target size', () => {
  const css = cssText(WarButton.styles);
  expect(css).toContain('box-sizing: border-box');
  expect(css).toContain('min-block-size: max(\n      24px');
  expect(css).toContain('min-inline-size: max(24px');
  expect(css).toContain("[part='base'][data-variant='outlined']");
  expect(css).toContain("[part='base'][data-variant='ghost']");
});

// BUTT-A01-F05: Link-Style Variant
test('BUTT-A01-F05: link variant switches element by href/as and supports underline modes', async () => {
  const btn = await add({ variant: 'link', underline: 'hover' }, 'Resend');
  expect(base(btn).localName).toBe('button');
  expect(base(btn).dataset.underline).toBe('hover');

  btn.underline = 'none';
  await btn.updateComplete;
  expect(base(btn).dataset.underline).toBe('none');

  btn.href = '/docs';
  await btn.updateComplete;
  expect(base(btn).localName).toBe('a');
  expect(base(btn).getAttribute('href')).toBe('/docs');

  btn.disabled = true;
  await btn.updateComplete;
  expect(base(btn).getAttribute('href')).toBeNull();
  expect(base(btn).getAttribute('aria-disabled')).toBe('true');

  btn.disabled = false;
  btn.href = undefined;
  btn.as = 'a';
  await btn.updateComplete;
  expect(base(btn).localName).toBe('a');
  expect(base(btn).getAttribute('role')).toBe('link');
  const click = vi.fn();
  btn.addEventListener('war-click', click);
  base(btn).dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
  expect(click).toHaveBeenCalledOnce();
});

// BUTT-A01-F06: Elevated Variant
test('BUTT-A01-F06: elevated variant clamps elevation between 0 and 3 and exposes hover/active CSS rules', async () => {
  const btn = await add({ variant: 'elevated', elevation: '7' }, 'Recenter');
  expect(btn.elevation).toBe(3);
  expect(base(btn).dataset.elevation).toBe('3');

  btn.elevation = -4;
  await btn.updateComplete;
  expect(btn.elevation).toBe(0);
  expect(base(btn).dataset.elevation).toBe('0');

  const css = cssText(WarButton.styles);
  expect(css).toContain("[data-variant='elevated'][data-elevation='1']:hover");
  expect(css).toContain("[data-variant='elevated'][data-elevation='3']:active");
});

// BUTT-A01-F07: Gradient Variant
test('BUTT-A01-F07: gradient variant supports flat identical stops, invalid fallback warning, and stop contrast check', async () => {
  WarButton.development = true;
  const warnings: WarButtonDevWarning[] = [];
  const contrastWarnings: WarButtonContrastWarning[] = [];
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);

  const c1 = palettes.blues.colors[3];
  const c2 = palettes.blues.colors[4];
  const btn = await add({
    variant: 'gradient',
    'gradient-from': c1,
    'gradient-to': c1,
    'gradient-angle': '90',
  });
  expect(base(btn).hasAttribute('data-gradient-flat')).toBe(true);
  expect(base(btn).style.getPropertyValue('--war-button-gradient-angle')).toBe(
    '90deg',
  );

  btn.onDevWarning = (w) => warnings.push(w);
  btn.onContrastWarning = (w) => contrastWarnings.push(w);

  btn.gradientFrom = 'invalid-stop';
  await btn.updateComplete;
  expect(warnings.some((w) => w.code === 'invalid-gradient-from')).toBe(true);

  const pale = palettes.blues.colors[0];
  const dark = palettes.blues.colors[4];
  const gradEval = evaluateGradientContrast(pale, dark, {
    labelColor: pale,
    contrastMode: 'auto',
  });
  expect(gradEval?.warning).toBeDefined();
  expect(gradEval?.worstRatio).toBeLessThan(4.5);

  btn.gradientFrom = pale;
  btn.gradientTo = dark;
  btn.labelColor = pale;
  await btn.updateComplete;
  expect(contrastWarnings.length).toBeGreaterThan(0);

  // Clean update with c2
  btn.gradientFrom = c1;
  btn.gradientTo = c2;
  btn.labelColor = undefined;
  await btn.updateComplete;
  expect(base(btn).hasAttribute('data-gradient-flat')).toBe(false);
});

// BUTT-A01-F10: Custom Intent from a Single Color
test('BUTT-A01-F10: customColor and registerIntent derive deterministic palettes including extreme luminance', async () => {
  WarButton.development = true;
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

  const clinicalColor = palettes.brand.colors[5];
  const p1 = deriveIntentPalette(clinicalColor);
  const p2 = deriveIntentPalette(clinicalColor);
  expect(p1).toEqual(p2);
  expect(p1?.contrastRatio).toBeGreaterThanOrEqual(4.5);

  const pureBlack = formatRgbHex(0, 0, 0);
  const pureWhite = formatRgbHex(255, 255, 255);
  const blackPalette = deriveIntentPalette(pureBlack);
  const whitePalette = deriveIntentPalette(pureWhite);
  expect(blackPalette?.contrastRatio).toBeGreaterThanOrEqual(4.5);
  expect(whitePalette?.contrastRatio).toBeGreaterThanOrEqual(4.5);
  expect(blackPalette?.hover).not.toBe(blackPalette?.base);
  expect(whitePalette?.border).not.toBe(pureWhite);

  // Missing customColor falls back to neutral with warning
  const missing = await add({ intent: 'custom' }, 'Missing');
  expect(missing.resolvedIntent).toBe('neutral');
  expect(warn).toHaveBeenCalled();

  // Registered custom intent updates reactively
  const customBtn = await add({ intent: 'clinical' }, 'Prescribe');
  expect(customBtn.resolvedIntent).toBe('primary'); // before registration
  expect(registerIntent('clinical', clinicalColor)).toBe(true);
  await customBtn.updateComplete;
  expect(customBtn.resolvedIntent).toBe('clinical');
  expect(base(customBtn).hasAttribute('data-custom-intent')).toBe(true);
});

// BUTT-A01-F11: Contrast-Safe Custom Colors
test('BUTT-A01-F11: contrastMode auto, enforce, and off handle manual and semi-transparent colors', async () => {
  WarButton.development = true;
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const mint = formatRgbHex(167, 243, 208);
  const paleText = formatRgbHex(241, 245, 249);

  // Auto chooses dark text for pale mint
  const autoPalette = deriveIntentPalette(mint, { contrastMode: 'auto' });
  expect(autoPalette?.contrastRatio).toBeGreaterThanOrEqual(4.5);

  // Enforce replaces insufficient manual labelColor
  const enforced = deriveIntentPalette(mint, {
    labelColor: paleText,
    contrastMode: 'enforce',
  });
  expect(enforced?.onBase).not.toBe(paleText);
  expect(enforced?.contrastRatio).toBeGreaterThanOrEqual(4.5);
  expect(enforced?.contrastWarning).toBeDefined();

  // Off keeps manual labelColor while emitting warning in dev mode
  const btn = await add({
    intent: 'custom',
    'custom-color': mint,
    'label-color': paleText,
    'contrast-mode': 'off',
  });
  const fired = vi.fn();
  btn.addEventListener('war-button-contrast-warning', fired);
  btn.labelColor = formatRgbHex(226, 232, 240);
  await btn.updateComplete;
  expect(fired).toHaveBeenCalled();

  // Semi-transparent 8-digit hex
  const alphaHex = `${palettes.brand.colors[0]}80`;
  const alphaPalette = deriveIntentPalette(alphaHex);
  expect(alphaPalette?.contrastRatio).toBeGreaterThanOrEqual(4.5);
});

// BUTT-A01-F12: Inverse / On-Dark Rendering & context inheritance
test('BUTT-A01-F12: inverse applies directly, inherits from surface context, and supports opt-out', async () => {
  const banner = document.createElement('div');
  banner.setAttribute('data-war-inverse', '');
  const inherited = new WarButton();
  inherited.textContent = 'Learn more';
  const optedOut = new WarButton();
  optedOut.textContent = 'Opt out';
  optedOut.setAttribute('inverse', 'false');
  banner.append(inherited, optedOut);
  document.body.append(banner);
  await inherited.updateComplete;
  await optedOut.updateComplete;

  expect(base(inherited).hasAttribute('data-inverse')).toBe(true);
  expect(base(optedOut).hasAttribute('data-inverse')).toBe(false);

  banner.setAttribute('data-war-inverse', 'false');
  await new Promise((r) => setTimeout(r));
  await inherited.updateComplete;
  expect(base(inherited).hasAttribute('data-inverse')).toBe(false);
});

// BUTT-A01-F13: Dashed Add-Action Style
test('BUTT-A01-F13: dashed applies to outlined and ghost, supports block, and warns/ignores on solid', async () => {
  WarButton.development = true;
  const warnings: WarButtonDevWarning[] = [];
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);

  const outlined = await add(
    { variant: 'outlined', dashed: '', block: '' },
    'Add card',
  );
  expect(base(outlined).hasAttribute('data-dashed')).toBe(true);
  expect(outlined.hasAttribute('block')).toBe(true);

  const solid = await add({ variant: 'solid' }, 'Submit');
  solid.onDevWarning = (w) => warnings.push(w);
  solid.dashed = true;
  await solid.updateComplete;
  expect(base(solid).hasAttribute('data-dashed')).toBe(false);
  expect(warnings.some((w) => w.code === 'dashed-with-solid')).toBe(true);
});

// BUTT-A01-F14: High-Emphasis CTA & Reduced Motion
test('BUTT-A01-F14: cta ignores link, warns on multiple CTAs, and respects prefers-reduced-motion', async () => {
  WarButton.development = true;
  const warnings: WarButtonDevWarning[] = [];
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);

  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );

  const cta1 = await add({ cta: '', attention: '' }, 'Get started');
  expect(base(cta1).hasAttribute('data-cta')).toBe(true);
  expect(base(cta1).hasAttribute('data-attention')).toBe(true);
  expect(cta1.hasAttribute('data-reduced-motion')).toBe(true);

  const cta2 = await add({ variant: 'gradient' }, 'Second CTA');
  cta2.onDevWarning = (w) => warnings.push(w);
  cta2.cta = true;
  await cta2.updateComplete;
  expect(warnings.some((w) => w.code === 'multiple-cta')).toBe(true);

  cta2.variant = 'link';
  await cta2.updateComplete;
  expect(base(cta2).hasAttribute('data-cta')).toBe(false);
  expect(warnings.some((w) => w.code === 'cta-with-link')).toBe(true);
});

// BUTT-A01-F15 & F16: Interaction states & Pressed toggle
test('BUTT-A01-F15 & F16: focusableWhenDisabled blocks clicks and standalone pressed toggles with onPressedChange', async () => {
  const focusable = await add({ 'focusable-when-disabled': '' }, 'Locked');
  const blockedClick = vi.fn();
  focusable.addEventListener('war-click', blockedClick);
  focusable.click();
  expect(blockedClick).not.toHaveBeenCalled();
  expect(base(focusable).hasAttribute('disabled')).toBe(false);
  expect(base(focusable).getAttribute('aria-disabled')).toBe('true');

  const toggle = await add({ variant: 'ghost', pressed: 'false' }, 'Bold');
  const pressedChanges: boolean[] = [];
  toggle.onPressedChange = (v) => pressedChanges.push(v);
  const eventFired = vi.fn();
  toggle.addEventListener('war-button-pressed-change', eventFired);

  expect(base(toggle).getAttribute('aria-pressed')).toBe('false');
  toggle.click();
  await toggle.updateComplete;
  expect(toggle.pressed).toBe(true);
  expect(base(toggle).getAttribute('aria-pressed')).toBe('true');
  expect(pressedChanges).toEqual([true]);
  expect(eventFired).toHaveBeenCalledOnce();
});

// BUTT-A01-F17 & F18: Forced-colors & Token overrides
test('BUTT-A01-F17 & F18: forced-colors CSS rules and --war-button-* token contract are present', async () => {
  const btn = await add({ 'forced-colors': '' }, 'Action');
  expect(btn.hasAttribute('forced-colors')).toBe(true);
  const css = cssText(WarButton.styles);
  expect(css).toContain('@media (forced-colors: active)');
  expect(css).toContain(':host([forced-colors])');
  expect(css).toContain('ButtonText');
  expect(css).toContain('LinkText');
  expect(css).toContain('--war-button-background');
  expect(css).toContain('--war-button-foreground');
  expect(css).toContain('--war-button-border');
  expect(css).toContain('--war-button-hover-opacity');
  expect(css).toContain('--war-button-active-opacity');
});

// BUTT-A01-F19: Intent icons & precedence
test('BUTT-A01-F19: intentIcon renders aria-hidden SVG for built-in intents and yields to startIcon and slot', async () => {
  const btn = await add({ intent: 'danger', 'intent-icon': '' }, 'Delete');
  const icon = btn.shadowRoot?.querySelector('[part=intent-icon]');
  expect(icon).not.toBeNull();
  expect(icon?.getAttribute('aria-hidden')).toBe('true');

  // Custom intent has no default icon
  btn.intent = 'custom';
  btn.customColor = palettes.brand.colors[0];
  await btn.updateComplete;
  expect(btn.shadowRoot?.querySelector('[part=intent-icon]')).toBeNull();

  // Explicit startIcon takes precedence
  btn.intent = 'danger';
  btn.startIcon = 'check';
  await btn.updateComplete;
  expect(
    btn.shadowRoot?.querySelector('[part=intent-icon] path')?.getAttribute('d'),
  ).toBe('m6 12 4 4 8-8');

  // Slotted start content replaces default/startIcon fallback
  const customSlot = document.createElement('span');
  customSlot.setAttribute('slot', 'start');
  customSlot.textContent = '*';
  btn.append(customSlot);
  await btn.updateComplete;
  await new Promise((r) => setTimeout(r));
  await btn.updateComplete;
  expect(btn.shadowRoot?.querySelector('[part=intent-icon]')).toBeNull();
});

// BUTT-A01-F20: Theme and colorScheme adaptation
test('BUTT-A01-F20: colorScheme and theme adapt to explicit and live system preferences', async () => {
  let listener: ((e: MediaQueryListEvent) => void) | undefined;
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: false,
      media: query,
      addEventListener: (_: string, cb: (e: MediaQueryListEvent) => void) => {
        if (query.includes('prefers-color-scheme')) listener = cb;
      },
      removeEventListener: vi.fn(),
    })),
  );

  const btn = await add({ 'color-scheme': 'system' }, 'Adaptive');
  expect(btn.getAttribute('data-resolved-scheme')).toBe('light');
  listener?.({ matches: true } as MediaQueryListEvent);
  await btn.updateComplete;
  expect(btn.getAttribute('data-resolved-scheme')).toBe('dark');

  btn.theme = 'light';
  await btn.updateComplete;
  expect(btn.getAttribute('data-war-theme')).toBe('light');
  expect(btn.getAttribute('data-resolved-scheme')).toBe('light');
});

// BUTT-A01-F21: Invalid value fallback & dev warnings
test('BUTT-A01-F21: invalid variant and intent fall back safely with dev-only did-you-mean warnings', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

  // Silent in production mode
  WarButton.development = false;
  const prod = await add({ variant: 'outlned', intent: 'dangr' }, 'Prod');
  expect(prod.resolvedVariant).toBe('solid');
  expect(prod.resolvedIntent).toBe('primary');
  expect(warn).not.toHaveBeenCalled();

  // Emits suggestions in dev mode
  WarButton.development = true;
  const devWarnings: WarButtonDevWarning[] = [];
  const dev = await add({}, 'Dev');
  dev.onDevWarning = (w) => devWarnings.push(w);
  dev.setAttribute('variant', 'outlned');
  dev.setAttribute('intent', 'Danger');
  await dev.updateComplete;

  expect(dev.resolvedVariant).toBe('solid');
  expect(dev.resolvedIntent).toBe('primary');
  expect(devWarnings.find((w) => w.prop === 'variant')?.suggestion).toBe(
    'outlined',
  );
  expect(devWarnings.find((w) => w.prop === 'intent')?.suggestion).toBe(
    'danger',
  );
});

test('an ancestor theme does not re-declare tokens on the host', async () => {
  document.documentElement.setAttribute('data-war-theme', 'dark');
  const btn = await add({}, 'Inherited');
  expect(btn.hasAttribute('data-war-theme')).toBe(false);
  expect(btn.getAttribute('data-resolved-scheme')).toBe('dark');
});
