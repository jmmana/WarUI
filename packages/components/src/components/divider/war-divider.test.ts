import type { CSSResult } from 'lit';
import { afterEach, expect, test, vi } from 'vitest';
import { WarDivider } from './war-divider.js';

async function addDivider(
  props: Record<string, unknown> = {},
): Promise<WarDivider> {
  const divider = new WarDivider();
  Object.assign(divider, props);
  document.body.append(divider);
  await divider.updateComplete;
  return divider;
}

function base(divider: WarDivider): HTMLElement {
  const element = divider.shadowRoot?.querySelector<HTMLElement>('[part=base]');
  if (!element) throw new Error('WarDivider did not render its line');
  return element;
}

function styleText(): string {
  return ([WarDivider.styles] as unknown[])
    .flat(Infinity)
    .map((sheet) => (sheet as CSSResult).cssText)
    .join('\n');
}

const cssValue = (divider: WarDivider, name: string): string =>
  base(divider).style.getPropertyValue(name);

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

// F01 horizontal
test('is a horizontal separator by default', async () => {
  const divider = await addDivider();
  expect(divider.orientation).toBe('horizontal');
  expect(divider.getAttribute('orientation')).toBe('horizontal');
  expect(base(divider).getAttribute('role')).toBe('separator');
  expect(base(divider).hasAttribute('aria-orientation')).toBe(false);
});

test('falls back to horizontal for an invalid orientation', async () => {
  const divider = await addDivider({ orientation: 'diagonal' });
  expect(divider.orientation).toBe('horizontal');
});

test('renders without a length and without width constraints', async () => {
  const divider = await addDivider({ length: '0' });
  expect(cssValue(divider, 'inline-size')).toBe('0px');
  divider.length = undefined;
  await divider.updateComplete;
  expect(cssValue(divider, 'inline-size')).toBe('');
});

test('nested dividers render independently', async () => {
  const outer = new WarDivider();
  const inner = new WarDivider();
  const wrapper = document.createElement('div');
  wrapper.append(outer, inner);
  document.body.append(wrapper);
  await Promise.all([outer.updateComplete, inner.updateComplete]);
  expect(base(outer)).not.toBe(base(inner));
});

// F02 vertical
test('exposes aria-orientation for a vertical divider', async () => {
  const divider = await addDivider({ orientation: 'vertical' });
  expect(divider.getAttribute('orientation')).toBe('vertical');
  expect(base(divider).getAttribute('aria-orientation')).toBe('vertical');
});

test('vertical length sets the block size', async () => {
  const divider = await addDivider({ orientation: 'vertical', length: '50%' });
  expect(cssValue(divider, 'block-size')).toBe('50%');
  expect(cssValue(divider, 'inline-size')).toBe('');
});

test('uses logical CSS properties only', () => {
  const css = styleText();
  expect(css).not.toMatch(/(margin|padding|border)-(left|right|top|bottom)/);
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i);
});

// F03 line styles
test.each(['solid', 'dashed', 'dotted', 'double'] as const)(
  'applies the %s line style',
  async (lineStyle) => {
    const divider = await addDivider({ lineStyle });
    expect(divider.getAttribute('line-style')).toBe(lineStyle);
    expect(cssValue(divider, '--_style')).toBe(lineStyle);
  },
);

test('falls back to solid for an invalid line style', async () => {
  const divider = await addDivider({ lineStyle: 'wiggly' });
  expect(divider.lineStyle).toBe('solid');
});

test('double lines are at least three border widths thick', async () => {
  const divider = await addDivider({ lineStyle: 'double' });
  expect(cssValue(divider, '--_t')).toContain('* 3');
});

// F04 thickness and length
test('accepts thickness tokens and pixels', async () => {
  const divider = await addDivider({ thickness: 'thick' });
  expect(cssValue(divider, '--_t')).toBe('calc(var(--war-border-width) * 4)');
  divider.thickness = '3px';
  await divider.updateComplete;
  expect(cssValue(divider, '--_t')).toBe('3px');
  divider.thickness = 5;
  await divider.updateComplete;
  expect(cssValue(divider, '--_t')).toBe('5px');
});

test('clamps huge thickness and ignores invalid thickness', async () => {
  const divider = await addDivider({ thickness: '9999' });
  expect(cssValue(divider, '--_t')).toBe('64px');
  divider.thickness = '-3';
  await divider.updateComplete;
  expect(cssValue(divider, '--_t')).toBe('');
  divider.thickness = 'banana';
  await divider.updateComplete;
  expect(cssValue(divider, '--_t')).toBe('');
});

test('zero thickness draws no line but keeps the separator', async () => {
  const divider = await addDivider({ thickness: '0' });
  expect(base(divider).hasAttribute('data-zero')).toBe(true);
  expect(base(divider).getAttribute('role')).toBe('separator');
});

test('accepts fixed and percent length, clamps percent, ignores invalid', async () => {
  const divider = await addDivider({ length: '120px' });
  expect(cssValue(divider, 'inline-size')).toBe('120px');
  divider.length = '50%';
  await divider.updateComplete;
  expect(cssValue(divider, 'inline-size')).toBe('50%');
  divider.length = '500%';
  await divider.updateComplete;
  expect(cssValue(divider, 'inline-size')).toBe('100%');
  divider.length = 'wide';
  await divider.updateComplete;
  expect(cssValue(divider, 'inline-size')).toBe('');
});

test('align is configurable and validated', async () => {
  const divider = await addDivider({ align: 'center' });
  expect(divider.getAttribute('align')).toBe('center');
  divider.align = 'nowhere' as never;
  await divider.updateComplete;
  expect(divider.align).toBe('start');
});

// F05 colour and opacity
test('applies tone colours and rejects invalid ones', async () => {
  const divider = await addDivider({ color: 'danger' });
  expect(divider.getAttribute('color')).toBe('danger');
  expect(styleText()).toContain('--_color: var(--war-color-danger)');
  divider.color = 'not-a-tone' as never;
  await divider.updateComplete;
  expect(divider.color).toBe('default');
});

test('opacity is clamped and invalid values fall back to 1', async () => {
  const divider = await addDivider({ opacity: 0.4 });
  expect(base(divider).style.opacity).toBe('0.4');
  divider.opacity = 7;
  await divider.updateComplete;
  expect(divider.opacity).toBe(1);
  divider.opacity = Number.NaN;
  await divider.updateComplete;
  expect(divider.opacity).toBe(1);
  divider.opacity = -1;
  await divider.updateComplete;
  expect(base(divider).style.opacity).toBe('0');
});

test('supports transparent colour and forced colours', async () => {
  const divider = await addDivider({ color: 'transparent' });
  expect(divider.color).toBe('transparent');
  expect(styleText()).toContain('forced-colors: active');
});

// F06 gradient
test('gradient values render and invalid ones fall back to none', async () => {
  const divider = await addDivider({ gradient: 'fade' });
  expect(base(divider).getAttribute('data-gradient')).toBe('fade');
  divider.gradient = 'rainbow' as never;
  await divider.updateComplete;
  expect(divider.gradient).toBe('none');
  expect(base(divider).hasAttribute('data-gradient')).toBe(false);
});

// F07 inset
test('inset and inset size are validated', async () => {
  const divider = await addDivider({ inset: 'both', insetSize: 'md' });
  expect(divider.getAttribute('inset')).toBe('both');
  expect(divider.getAttribute('inset-size')).toBe('md');
  divider.inset = 'sideways' as never;
  divider.insetSize = '0' as never;
  await divider.updateComplete;
  expect(divider.inset).toBe('none');
  expect(divider.insetSize).toBe('xl');
});

test('inset amounts are spacing tokens', () => {
  expect(styleText()).toContain('--_inset: var(--war-space-md)');
});

// F08 spacing
test('spacing uses tokens and rejects negative or unknown values', async () => {
  const divider = await addDivider({ spacing: 'lg' });
  expect(divider.getAttribute('spacing')).toBe('lg');
  expect(styleText()).toContain('--_space: var(--war-space-lg)');
  divider.spacing = '-1' as never;
  await divider.updateComplete;
  expect(divider.spacing).toBe('sm');
  divider.spacing = 'none';
  await divider.updateComplete;
  expect(divider.spacing).toBe('none');
});

test('spacing is padding so it never collapses', () => {
  expect(styleText()).toMatch(/padding-block: var\(--_space\)/);
});

// F09 cap
test('cap shapes are validated', async () => {
  const divider = await addDivider({ cap: 'round' });
  expect(base(divider).getAttribute('data-cap')).toBe('round');
  divider.cap = 'square' as never;
  await divider.updateComplete;
  expect(divider.cap).toBe('none');
});

// F10 pattern
test('patterns render horizontally and invalid ones fall back to none', async () => {
  const divider = await addDivider({ pattern: 'zigzag' });
  expect(base(divider).getAttribute('data-pattern')).toBe('zigzag');
  divider.pattern = 'blob' as never;
  await divider.updateComplete;
  expect(divider.pattern).toBe('none');
});

test('ornament pattern renders a decorative glyph', async () => {
  const divider = await addDivider({ pattern: 'ornament' });
  expect(base(divider).querySelector('span')?.getAttribute('aria-hidden')).toBe(
    'true',
  );
});

test('patterns are ignored for vertical dividers', async () => {
  const divider = await addDivider({ pattern: 'wavy', orientation: 'vertical' });
  expect(base(divider).hasAttribute('data-pattern')).toBe(false);
});

// F11 hairline
test('hairline uses the device-pixel variable', async () => {
  const divider = await addDivider({ hairline: true });
  expect(divider.hasAttribute('hairline')).toBe(true);
  expect(cssValue(divider, '--_t')).toBe('var(--_hairline)');
  expect(styleText()).toContain('min-resolution: 2dppx');
});

// F12 animate
test('draws immediately when IntersectionObserver is unavailable', async () => {
  vi.stubGlobal('IntersectionObserver', undefined);
  const divider = await addDivider({ animated: true });
  expect(base(divider).getAttribute('data-drawn')).toBe('true');
});

test('draws in once when it enters view', async () => {
  let callback: IntersectionObserverCallback = () => undefined;
  const disconnect = vi.fn();
  class FakeObserver {
    constructor(cb: IntersectionObserverCallback) {
      callback = cb;
    }
    observe = vi.fn();
    disconnect = disconnect;
  }
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  const divider = new WarDivider();
  const onDraw = vi.fn();
  divider.addEventListener('war-draw', onDraw);
  divider.animated = true;
  document.body.append(divider);
  await divider.updateComplete;
  expect(base(divider).getAttribute('data-drawn')).toBe('false');
  callback(
    [{ isIntersecting: true } as IntersectionObserverEntry],
    {} as IntersectionObserver,
  );
  await divider.updateComplete;
  expect(base(divider).getAttribute('data-drawn')).toBe('true');
  expect(onDraw).toHaveBeenCalledTimes(1);
  expect(disconnect).toHaveBeenCalled();
});

test('draws instantly under reduced motion', async () => {
  vi.stubGlobal('IntersectionObserver', class {
    observe = vi.fn();
    disconnect = vi.fn();
  });
  const original: unknown = Reflect.get(window, 'matchMedia');
  Reflect.set(window, 'matchMedia', (query: string) => ({
    matches: query.includes('reduce'),
  }));
  try {
    const divider = await addDivider({ animated: true });
    expect(base(divider).getAttribute('data-drawn')).toBe('true');
  } finally {
    Reflect.set(window, 'matchMedia', original);
  }
});

test('reduced motion and print styles disable the transform', () => {
  const css = styleText();
  expect(css).toContain('prefers-reduced-motion: reduce');
  expect(css).toContain('@media print');
});

// Accessibility
test('a decorative divider is hidden from assistive technology', async () => {
  const divider = await addDivider({ decorative: true, label: 'Ignored' });
  expect(base(divider).getAttribute('role')).toBe('none');
  expect(base(divider).hasAttribute('aria-label')).toBe(false);
});

test('a meaningful divider can be named and is not focusable', async () => {
  const divider = await addDivider({ label: ' Sections ' });
  expect(base(divider).getAttribute('aria-label')).toBe('Sections');
  expect(base(divider).hasAttribute('tabindex')).toBe(false);
});
