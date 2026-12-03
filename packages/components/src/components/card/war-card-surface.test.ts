import type { CSSResult } from 'lit';
import { afterEach, expect, test } from 'vitest';
import { WarCard } from './war-card.js';
import { blurOf, levelOf, radiusOf } from './card-surface.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function add(
  attrs: Record<string, string> = {},
  inner = 'Body text',
): Promise<WarCard> {
  const el = new WarCard();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.innerHTML = inner;
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const base = (el: WarCard): HTMLElement =>
  el.shadowRoot!.querySelector('[part~="base"]')!;
const css = (): string =>
  (WarCard.styles as CSSResult[]).map((style) => style.cssText).join('\n');
const rule = (selector: string): string => {
  const start = css().indexOf(selector);
  expect(start, selector).toBeGreaterThan(-1);
  return css().slice(start, css().indexOf('}', start));
};

// F01
test('CARD-A02-F01: filled variant uses a solid surface colour', async () => {
  const el = await add();
  expect(base(el).dataset.variant).toBe('filled');
  expect(css()).toContain(
    'var(--war-card-background, var(--_surface, var(--war-color-surface)))',
  );
  expect(rule("article[data-variant='outlined']")).not.toContain('filled');
});
test('CARD-A02-F01: outlined variant uses a transparent background with a visible border', async () => {
  const el = await add({ variant: 'outlined' });
  expect(base(el).dataset.variant).toBe('outlined');
  const text = rule("article[data-variant='outlined']");
  expect(text).toContain('--_surface: transparent');
  expect(text).toContain('var(--war-color-border)');
});
test('CARD-A02-F01: soft variant uses a low-contrast tonal background', async () => {
  const el = await add({ variant: 'soft', tone: 'success' });
  expect(base(el).dataset.variant).toBe('soft');
  expect(base(el).getAttribute('style')).toContain(
    '--_tone:var(--war-color-success-container)',
  );
  expect(rule("article[data-variant='soft']")).toContain(
    '--_surface: var(--_tone',
  );
});
test('CARD-A02-F01: a missing or invalid variant falls back to the appearance, then filled; runtime changes apply', async () => {
  const el = await add({ variant: 'bogus', appearance: 'outlined' });
  expect(base(el).dataset.variant).toBe('outlined');
  el.variant = 'soft';
  await el.updateComplete;
  expect(base(el).dataset.variant).toBe('soft');
  el.variant = 'nope' as 'soft';
  el.appearance = 'nope' as 'soft';
  await el.updateComplete;
  expect(base(el).dataset.variant).toBe('filled');
});

// F02
test('CARD-A02-F02: elevation levels map to predefined shadow tokens', async () => {
  const el = await add({ elevation: '3' });
  expect(base(el).dataset.elevation).toBe('3');
  expect(rule("article[data-elevation='3']")).toContain('var(--_s3)');
  expect(css()).toContain('var(--war-card-shadow-3,');
  el.elevation = 'high';
  await el.updateComplete;
  expect(base(el).dataset.elevation).toBe('5');
});
test('CARD-A02-F02: zero elevation produces a flat surface', async () => {
  const el = await add({ elevation: '0', variant: 'elevated' });
  expect(base(el).dataset.elevation).toBe('0');
  expect(css()).toContain('--_s0: none');
});
test('CARD-A02-F02: elevation does not affect layout size', async () => {
  await add({ elevation: '4' });
  const rules =
    css().match(/article\[data-elevation='\d'\]\s*\{[^}]*\}/g) ?? [];
  expect(rules).toHaveLength(6);
  for (const text of rules)
    expect(text).not.toMatch(/margin|padding|width|height|border/);
});
test('CARD-A02-F02: negative, fractional and invalid values are clamped and the elevated variant rests at 2', async () => {
  expect(levelOf(-3, 0)).toBe(0);
  expect(levelOf('9', 0)).toBe(5);
  expect(levelOf('junk', 1)).toBe(1);
  const el = await add({ variant: 'elevated' });
  expect(base(el).dataset.elevation).toBe('2');
  el.elevation = '-2';
  await el.updateComplete;
  expect(base(el).dataset.elevation).toBe('0');
});

// F03
test('CARD-A02-F03: hover raises the elevation when configured', async () => {
  const el = await add({ interactive: '', 'hover-elevation': '4' });
  expect(base(el).dataset.hoverElevation).toBe('4');
  expect(css()).toContain(
    ":host(:is([interactive], [selectable], [href]):not([disabled])) article[data-hover-elevation='4']:hover",
  );
});
test('CARD-A02-F03: focus raises the elevation when configured', async () => {
  const el = await add({ interactive: '', 'focus-elevation': 'medium' });
  expect(base(el).dataset.focusElevation).toBe('3');
  expect(css()).toContain(':focus-within) article[data-focus-elevation=');
  expect(el.getAttribute('tabindex')).toBe('0');
});
test('CARD-A02-F03: elevation returns to the resting level when interaction ends', async () => {
  const el = await add({
    interactive: '',
    elevation: '1',
    'hover-elevation': '4',
  });
  expect(base(el).dataset.elevation).toBe('1');
  expect(rule("article[data-elevation='1']")).toContain('var(--_s1)');
  expect(css()).toContain('transition:');
});
test('CARD-A02-F03: reduced motion removes the transition and focus stays visible', async () => {
  expect(css()).toMatch(
    /prefers-reduced-motion: reduce\)\s*\{\s*article\s*\{\s*transition: none/,
  );
  expect(css()).toContain(':host(:focus-visible)');
  const el = await add({ 'hover-elevation': '4' });
  el.focus();
  expect(el.hasAttribute('tabindex')).toBe(false);
});

// F04
test('CARD-A02-F04: radius accepts token names or CSS length values', async () => {
  expect(radiusOf('lg')).toBe('var(--war-radius-lg)');
  expect(radiusOf('12px')).toBe('12px');
  expect(radiusOf('-4px')).toBeUndefined();
  expect(radiusOf('url(x)')).toBeUndefined();
  const el = await add({ radius: '1.5rem' });
  expect(base(el).getAttribute('style')).toContain('--_radius:1.5rem');
});
test('CARD-A02-F04: all four corners update together through one radius', async () => {
  expect(css().replace(/\s+/g, '')).toContain(
    'border-radius:var(--war-card-radius,var(--_radius,var(--war-radius-md)))',
  );
  const el = await add({ shape: 'pill' });
  expect(base(el).getAttribute('style')).toContain(
    '--_radius:var(--war-radius-full)',
  );
});
test('CARD-A02-F04: a radius of zero produces sharp corners', async () => {
  const el = await add({ radius: '0' });
  expect(base(el).getAttribute('style')).toContain('--_radius:0');
  const none = await add({ radius: 'none' });
  expect(base(none).getAttribute('style')).toContain('--_radius:0');
  const square = await add({ shape: 'square' });
  expect(base(square).getAttribute('style')).toContain('--_radius:0');
});
test('CARD-A02-F04: radius does not change the accessibility tree and an invalid radius keeps the default', async () => {
  const el = await add({ radius: 'bogus', heading: 'T' });
  expect(base(el).getAttribute('style')).not.toContain('--_radius');
  expect(base(el).hasAttribute('role')).toBe(false);
});

// F05
test('CARD-A02-F05: accent bar uses the supplied colour token', async () => {
  const el = await add({ accent: 'danger' });
  expect(base(el).dataset.accent).toBe('danger');
  expect(base(el).getAttribute('style')).toContain(
    '--_accent:var(--war-color-danger)',
  );
  expect(rule('article[data-accent]::before')).toContain(
    'var(--war-card-accent-color, var(--_accent))',
  );
});
test('CARD-A02-F05: position can be start, end, top or bottom', async () => {
  const el = await add({ accent: 'info' });
  for (const position of ['start', 'end', 'top', 'bottom'] as const) {
    el.accentPosition = position;
    await el.updateComplete;
    expect(base(el).dataset.accentPosition).toBe(position);
  }
  el.accentPosition = 'weird' as 'start';
  await el.updateComplete;
  expect(base(el).dataset.accentPosition).toBe('start');
});
test('CARD-A02-F05: accent can be turned off without affecting other styling', async () => {
  const el = await add({ accent: 'success', variant: 'outlined' });
  el.accent = 'none';
  await el.updateComplete;
  expect(base(el).hasAttribute('data-accent')).toBe(false);
  expect(base(el).dataset.variant).toBe('outlined');
  el.accent = '';
  await el.updateComplete;
  expect(base(el).hasAttribute('data-accent')).toBe(false);
});
test('CARD-A02-F05: accent is decorative and stays out of the accessibility tree', async () => {
  const el = await add({ accent: 'warning' });
  expect(rule('article[data-accent]::before')).toContain("content: ''");
  expect(rule('article[data-accent]::before')).toContain(
    'pointer-events: none',
  );
  expect(base(el).hasAttribute('aria-label')).toBe(false);
});

// F06
test('CARD-A02-F06: selected state is visually distinct from the resting state', async () => {
  const el = await add({ selected: '' });
  expect(base(el).hasAttribute('data-selected')).toBe(true);
  expect(rule('article[data-selected]::after')).toContain('border: 2px solid');
  el.selected = false;
  await el.updateComplete;
  expect(base(el).hasAttribute('data-selected')).toBe(false);
});
test('CARD-A02-F06: selected state works with all surface variants', async () => {
  for (const variant of ['filled', 'outlined', 'soft', 'elevated'] as const) {
    const el = await add({ variant, selected: '' });
    expect(base(el).dataset.variant).toBe(variant);
    expect(base(el).hasAttribute('data-selected')).toBe(true);
  }
});
test('CARD-A02-F06: selected state can be controlled externally and is exposed via aria-pressed / aria-checked', async () => {
  const el = await add({ selectable: '' });
  // role=option needs a listbox parent; a standalone selectable card is a toggle button.
  expect(base(el).getAttribute('role')).toBe('button');
  expect(base(el).getAttribute('aria-pressed')).toBe('false');
  el.selected = true;
  await el.updateComplete;
  expect(base(el).getAttribute('aria-pressed')).toBe('true');
  const box = await add({ checked: '' });
  expect(base(box).getAttribute('role')).toBe('checkbox');
  expect(base(box).getAttribute('aria-checked')).toBe('true');
  const plain = await add();
  expect(base(plain).hasAttribute('aria-pressed')).toBe(false);
});
test('CARD-A02-F06: selected with accent and rapid changes stay consistent', async () => {
  const el = await add({ selectable: '', accent: 'info' });
  for (let i = 0; i < 5; i++) el.selected = !el.selected;
  await el.updateComplete;
  expect(base(el).getAttribute('aria-pressed')).toBe('true');
  expect(base(el).dataset.accent).toBe('info');
});

// F07
test('CARD-A02-F07: disabled cards ignore pointer and keyboard activation', async () => {
  const el = await add(
    { disabled: '', interactive: '' },
    '<button id="b">x</button>',
  );
  let clicks = 0;
  let keys = 0;
  el.addEventListener('click', () => clicks++);
  el.querySelector('#b')!.addEventListener('click', () => clicks++);
  el.addEventListener('keydown', () => keys++);
  el.querySelector('#b')!.dispatchEvent(
    new MouseEvent('click', { bubbles: true, cancelable: true }),
  );
  el.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    }),
  );
  expect(clicks).toBe(0);
  expect(keys).toBe(0);
  // A03-F12: no pointer-events:none, so the text stays selectable.
  expect(rule(':host([disabled]) {')).not.toContain('pointer-events');
});
test('CARD-A02-F07: read-only cards stay navigable and activatable', async () => {
  const el = await add({ 'read-only': '', interactive: '' });
  let clicks = 0;
  el.addEventListener('click', () => clicks++);
  el.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    }),
  );
  expect(clicks).toBe(1);
  expect(base(el).hasAttribute('data-read-only')).toBe(true);
  expect(el.getAttribute('tabindex')).toBe('0');
});
test('CARD-A02-F07: content remains readable under the disabled treatment', async () => {
  const el = await add({ disabled: '', heading: 'Plan' }, 'Still readable');
  expect(rule(':host([disabled]) article')).toContain('opacity: 0.6');
  expect(el.shadowRoot!.querySelector('slot')).not.toBeNull();
  expect(base(el).hasAttribute('hidden')).toBe(false);
});
test('CARD-A02-F07: disabled is exposed via aria-disabled and the card leaves the tab order', async () => {
  const el = await add({ interactive: '' });
  expect(el.getAttribute('tabindex')).toBe('0');
  el.disabled = true;
  await el.updateComplete;
  expect(base(el).getAttribute('aria-disabled')).toBe('true');
  expect(el.hasAttribute('tabindex')).toBe(false);
  el.disabled = false;
  await el.updateComplete;
  expect(el.getAttribute('tabindex')).toBe('0');
  expect(base(el).hasAttribute('aria-disabled')).toBe(false);
});

// F08
test('CARD-A02-F08: hover state is visible on pointer devices', () => {
  expect(css()).toMatch(
    /@media \(hover: hover\)\s*\{\s*:host\(:is\(\[interactive\], \[selectable\], \[href\]\):not\(\[disabled\]\)\) article:hover/,
  );
});
test('CARD-A02-F08: active state is visible while the pointer is down', () => {
  expect(rule(':host(:is([interactive], [selectable], [href]):not([disabled])) article:active')).toContain(
    'background-color: color-mix',
  );
  expect(rule(':host(:is([interactive], [selectable], [href]):not([disabled])) article:active')).toContain(
    '12%',
  );
});
test('CARD-A02-F08: feedback is disabled when the card is not interactive', async () => {
  const el = await add();
  expect(el.hasAttribute('interactive')).toBe(false);
  expect(css()).not.toMatch(/\n\s*article:hover/);
  expect(el.hasAttribute('tabindex')).toBe(false);
});
test('CARD-A02-F08: keyboard activation works and the focus ring remains the keyboard indicator', async () => {
  const el = await add({ interactive: '' });
  let clicks = 0;
  el.addEventListener('click', () => clicks++);
  el.dispatchEvent(
    new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }),
  );
  expect(clicks).toBe(1);
  expect(css()).toContain(':host(:focus-visible)');
});

// F09
test('CARD-A02-F09: glass surface uses a semi-transparent background', async () => {
  const el = await add({ surface: 'glass' });
  expect(base(el).dataset.surface).toBe('glass');
  expect(rule("article[data-surface='glass']")).toContain('60%');
});
test('CARD-A02-F09: backdrop blur is applied when supported, with a configurable amount', async () => {
  expect(rule("article[data-surface='glass']")).toContain(
    'backdrop-filter: blur(var(--_blur, 12px))',
  );
  expect(blurOf('8')).toBe('8px');
  expect(blurOf('1rem')).toBe('1rem');
  expect(blurOf('1px; display:none')).toBeUndefined();
  const el = await add({ surface: 'glass', 'blur-radius': '20' });
  expect(base(el).getAttribute('style')).toContain('--_blur:20px');
});
test('CARD-A02-F09: falls back to a solid surface when blur is unavailable', () => {
  const text = css();
  const at = text.indexOf('@supports not (backdrop-filter: blur(1px))');
  expect(at).toBeGreaterThan(-1);
  expect(text.slice(at, at + 200)).toContain(
    '--_surface: var(--war-color-surface)',
  );
});

// F10
test('CARD-A02-F10: gradient uses colours from the design-token palette', async () => {
  const el = await add({ gradient: '', 'surface-tone': 'info' });
  expect(base(el).hasAttribute('data-gradient')).toBe(true);
  expect(base(el).getAttribute('style')).toContain(
    '--_tone:var(--war-color-info-container)',
  );
  const text = rule('article[data-gradient]');
  expect(text).toContain('var(--war-color-surface)');
  expect(text).not.toMatch(/#|rgb|hsl|oklch\(/);
});
test('CARD-A02-F10: text contrast stays sufficient because the gradient ends in a container tone', () => {
  expect(rule('article[data-gradient]')).toContain('-container');
  expect(css()).toMatch(
    /forced-colors: active\)\s*\{\s*article\s*\{\s*background-image: none/,
  );
});
test('CARD-A02-F10: gradient can be disabled to return to a flat surface', async () => {
  const el = await add({ gradient: '' });
  el.gradient = false;
  await el.updateComplete;
  expect(base(el).hasAttribute('data-gradient')).toBe(false);
});

// F11
test('CARD-A02-F11: shadow offset follows the configured light direction', async () => {
  const el = await add({ 'light-direction': 'bottom' });
  expect(base(el).dataset.light).toBe('bottom');
  expect(rule("article[data-light='bottom']")).toContain('--_dy: -1');
  expect(rule("article[data-light='start']")).toContain('--_dx: 1');
  expect(rule("article[data-light='end']")).toContain('--_dx: -1');
});
test('CARD-A02-F11: elevation level still controls shadow strength', () => {
  expect(css()).toContain('calc(var(--_lx) * 4px) calc(var(--_ly) * 4px) 16px');
  expect(css()).toContain('calc(var(--_lx) * 1px) calc(var(--_ly) * 1px) 4px');
});
test('CARD-A02-F11: the default light direction is top and RTL mirrors horizontal offsets', async () => {
  const el = await add();
  expect(base(el).dataset.light).toBe('top');
  expect(rule(':host(:dir(rtl)) article')).toContain('--_dir: -1');
  el.lightDirection = 'sideways' as 'top';
  await el.updateComplete;
  expect(base(el).dataset.light).toBe('top');
});

// F12
test('CARD-A02-F12: shadows and blur are removed under print', () => {
  const text = css();
  const at = text.indexOf('@media print');
  expect(at).toBeGreaterThan(-1);
  const block = text.slice(at, text.indexOf('}', at));
  expect(block).toContain('box-shadow: none');
  expect(block).toContain('backdrop-filter: none');
  expect(block).toContain('background-image: none');
});
test('CARD-A02-F12: borders remain visible for separation', () => {
  const text = css();
  expect(text.slice(text.indexOf('@media print'))).toContain(
    'border: 1px solid currentColor',
  );
});
test('CARD-A02-F12: text contrast stays high and printVariant="preserve" opts out', async () => {
  const text = css();
  expect(text.slice(text.indexOf('@media print'))).toContain(
    'color: var(--war-color-on-surface)',
  );
  expect(text).toContain(":host(:not([print-variant='preserve'])) article");
  expect(text).toContain(
    ":host([data-print-preview]:not([print-variant='preserve'])) article",
  );
  const el = await add({ 'print-variant': 'preserve' });
  expect(el.printVariant).toBe('preserve');
});
