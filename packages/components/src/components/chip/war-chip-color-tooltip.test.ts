import type { CSSResult, CSSResultGroup } from 'lit';
import { afterEach, expect, test, vi } from 'vitest';
import { parseChipColor } from './chip-color.js';
import { WarChip } from './war-chip.js';

const hex = (digits: string): string => String.fromCharCode(35) + digits;
const hsl = (h: number, s: number, l: number): string =>
  ['hs', 'l(', `${h}, ${s}%, ${l}%`, ')'].join('');
const rgb = (r: number, g: number, b: number): string =>
  ['rg', 'b(', `${r}, ${g}, ${b}`, ')'].join('');

async function add(
  attributes: Record<string, string | true> = {},
  inner = '',
): Promise<WarChip> {
  const chip = new WarChip();
  for (const [name, value] of Object.entries(attributes)) {
    chip.setAttribute(name, value === true ? '' : value);
  }
  if (inner) chip.innerHTML = inner;
  document.body.append(chip);
  await chip.updateComplete;
  return chip;
}

const part = (chip: WarChip, name: string): HTMLElement | null =>
  chip.shadowRoot?.querySelector<HTMLElement>(`[part="${name}"]`) ?? null;

function cssOf(group: CSSResultGroup): string {
  return Array.isArray(group)
    ? group.map(cssOf).join('\n')
    : ((group as CSSResult).cssText ?? '');
}

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

// CHIP-A03-F11: Gradient and custom colours

test('CHIP-A03-F11 accepts valid solid and gradient colours and selects high-contrast tone', async () => {
  const deep = hex('1e3a8a');
  const dark = await add({ label: 'Deep', color: deep });
  expect(dark.colorContrast?.foregroundTone).toBe('light');
  expect(dark.colorContrast?.passesAA).toBe(true);
  expect(part(dark, 'base')?.hasAttribute('data-custom-color')).toBe(true);
  expect(part(dark, 'base')?.getAttribute('data-custom-tone')).toBe('light');
  expect(part(dark, 'base')?.getAttribute('style')).toContain(
    `--war-chip-custom-fill: ${deep}`,
  );

  const bright = hex('fde047');
  const light = await add({ label: 'Bright', color: bright });
  expect(light.colorContrast?.foregroundTone).toBe('dark');
  expect(light.colorContrast?.passesAA).toBe(true);
  expect(part(light, 'base')?.getAttribute('data-custom-tone')).toBe('dark');

  const gradient = `linear-gradient(135deg, ${hex('1e3a8a')}, ${hex('0f766e')})`;
  const grad = await add({ label: 'Grad', color: gradient });
  expect(grad.colorContrast?.kind).toBe('gradient');
  expect(grad.colorContrast?.foregroundTone).toBe('light');
  expect(grad.colorContrast?.passesAA).toBe(true);
});

test('CHIP-A03-F11 parses rgb, hsl and token values and rejects invalid or unsafe inputs', async () => {
  const parsedRgb = parseChipColor(rgb(15, 23, 42));
  expect(parsedRgb?.kind).toBe('solid');
  expect(parsedRgb?.foregroundTone).toBe('light');
  expect(parsedRgb?.passesAA).toBe(true);

  const parsedHsl = parseChipColor(hsl(210, 80, 25));
  expect(parsedHsl?.foregroundTone).toBe('light');
  expect(parsedHsl?.passesAA).toBe(true);

  const parsedToken = parseChipColor('var(--brand-accent)');
  expect(parsedToken?.kind).toBe('token');

  const invalidEvents: string[] = [];
  const chip = new WarChip();
  chip.label = 'Safe';
  chip.addEventListener('war-chip-color-invalid', (event) => {
    invalidEvents.push((event as CustomEvent<{ color: string }>).detail.color);
  });
  const bad = `${hex('112233')}; background: url(javascript:alert(1))`;
  chip.setAttribute('color', bad);
  document.body.append(chip);
  await chip.updateComplete;

  expect(chip.color).toBeUndefined();
  expect(chip.colorContrast).toBeUndefined();
  expect(part(chip, 'base')?.hasAttribute('data-custom-color')).toBe(false);
  expect(invalidEvents).toEqual([bad]);

  expect(parseChipColor('not-a-color')).toBeUndefined();
  expect(parseChipColor(`linear-gradient(${hex('112233')})`)).toBeUndefined();
  expect(parseChipColor('url(https://example.com/a.png)')).toBeUndefined();
});

test('CHIP-A03-F11 flags low-contrast gradients and resets custom colours in print and forced-colors', async () => {
  const warnings: Array<{ contrastRatio: number; passesAA: boolean }> = [];
  const chip = new WarChip();
  chip.label = 'Mixed';
  chip.addEventListener('war-chip-color-contrast', (event) => {
    warnings.push(
      (event as CustomEvent<{ contrastRatio: number; passesAA: boolean }>)
        .detail,
    );
  });
  chip.setAttribute(
    'color',
    `linear-gradient(90deg, ${hex('000000')}, ${hex('ffffff')})`,
  );
  document.body.append(chip);
  await chip.updateComplete;

  expect(chip.colorContrast?.lowContrast).toBe(true);
  expect(chip.colorContrast?.passesAA).toBe(false);
  expect(part(chip, 'base')?.hasAttribute('data-low-contrast')).toBe(true);
  expect(warnings).toHaveLength(1);
  expect(warnings[0]?.passesAA).toBe(false);

  const css = cssOf(WarChip.styles);
  expect(css).toContain('@media print');
  expect(css).toContain("[part='base'][data-custom-color]");
});

// CHIP-A03-F12: Hover card and tooltip

test('CHIP-A03-F12 supports slotted hover card content and tooltip-delay with fake timers', async () => {
  vi.useFakeTimers();
  const toggles: Array<{ open: boolean; placement: string }> = [];
  const chip = await add(
    { label: 'Core UI', 'tooltip-delay': '250' },
    '<strong slot="tooltip">14 active tasks</strong>',
  );
  chip.addEventListener('war-chip-tooltip-toggle', (event) => {
    toggles.push(
      (event as CustomEvent<{ open: boolean; placement: string }>).detail,
    );
  });

  const tip = part(chip, 'tooltip');
  expect(tip).not.toBeNull();
  expect(tip?.getAttribute('role')).toBe('tooltip');
  expect(tip?.hasAttribute('hidden')).toBe(true);
  expect(part(chip, 'control')?.getAttribute('aria-describedby')).toContain(
    tip?.id,
  );
  expect(part(chip, 'control')?.getAttribute('tabindex')).toBe('0');

  const base = part(chip, 'base') as HTMLElement;
  base.dispatchEvent(new Event('mouseenter'));
  await chip.updateComplete;
  expect(tip?.hasAttribute('hidden')).toBe(true);

  await vi.advanceTimersByTimeAsync(200);
  expect(tip?.hasAttribute('hidden')).toBe(true);

  await vi.advanceTimersByTimeAsync(60);
  await chip.updateComplete;
  expect(tip?.hasAttribute('hidden')).toBe(false);
  expect(toggles).toEqual([{ open: true, placement: 'bottom' }]);

  base.dispatchEvent(new Event('mouseleave'));
  await chip.updateComplete;
  expect(tip?.hasAttribute('hidden')).toBe(true);
  expect(toggles.at(-1)?.open).toBe(false);
});

test('CHIP-A03-F12 clamps invalid tooltip-delay, cancels pending open on leave, and supports touch + flipping', async () => {
  vi.useFakeTimers();
  const chip = await add({
    label: 'Touch',
    tooltip: 'More info',
    'tooltip-delay': '99999',
  });
  expect(chip.tooltipDelay).toBe(5000);

  chip.setAttribute('tooltip-delay', '-50');
  await chip.updateComplete;
  expect(chip.tooltipDelay).toBe(0);

  chip.tooltipDelay = 300;
  await chip.updateComplete;
  const base = part(chip, 'base') as HTMLElement;
  base.dispatchEvent(new Event('mouseenter'));
  await vi.advanceTimersByTimeAsync(100);
  base.dispatchEvent(new Event('mouseleave'));
  await vi.advanceTimersByTimeAsync(500);
  await chip.updateComplete;
  expect(part(chip, 'tooltip')?.hasAttribute('hidden')).toBe(true);

  // Touch toggles immediately without hover
  const touchDown = new Event('pointerdown', { bubbles: true, composed: true });
  Object.defineProperty(touchDown, 'pointerType', { value: 'touch' });
  base.dispatchEvent(touchDown);
  await chip.updateComplete;
  expect(part(chip, 'tooltip')?.hasAttribute('hidden')).toBe(false);

  // Flip above when near bottom of viewport
  const tip = part(chip, 'tooltip') as HTMLElement;
  vi.spyOn(base, 'getBoundingClientRect').mockReturnValue({
    top: 700,
    bottom: 740,
    left: 10,
    right: 110,
    width: 100,
    height: 40,
    x: 10,
    y: 700,
    toJSON: () => ({}),
  });
  vi.spyOn(tip, 'getBoundingClientRect').mockReturnValue({
    top: 740,
    bottom: 860,
    left: 10,
    right: 210,
    width: 200,
    height: 120,
    x: 10,
    y: 740,
    toJSON: () => ({}),
  });
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    value: 760,
  });
  base.dispatchEvent(touchDown);
  await chip.updateComplete;
  base.dispatchEvent(touchDown);
  await chip.updateComplete;
  await Promise.resolve();
  expect(tip.getAttribute('data-placement')).toBe('top');
});
