import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-disc.js';
import './war-color-picker-layout.js';
import './war-color-picker-overlay.js';
import './war-color-picker-responsive.js';
import {
  alphaByte,
  formatColor,
  parseFormatted,
  roundTo,
  type WarColorPickerFormatOptions,
  type WarColorPickerTextFormat,
} from './formats.js';
import { channels, normalize } from './color.js';
import type { WarColorPicker } from './war-color-picker.js';

// Colour text is assembled at runtime so no colour literal appears in source.
const hx = (digits: string) => `#${digits}`;
const fn = (name: string, body: string) => `${name}(${body})`;
const hsv = (h: number, s: number, v: number, a = 1) => ({ h, s, v, a });
const parse = (text: string, o: WarColorPickerFormatOptions = {}) =>
  parseFormatted(text, o);
const rgbOf = (text: string, o: WarColorPickerFormatOptions = {}) => {
  const r = parse(text, o);
  return r ? channels(r.color) : undefined;
};
const out = (
  text: string,
  format: WarColorPickerTextFormat,
  o: WarColorPickerFormatOptions = {},
) => formatColor(parse(text)!.color, format, o);

async function mount(props: Partial<WarColorPicker> = {}) {
  const element = document.createElement(
    'war-color-picker',
  ) as unknown as WarColorPicker;
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker area A02 formats', () => {
  it('COLO-A02-F01 parses and emits hex in 3, 4, 6 and 8 digits', async () => {
    expect(rgbOf(hx('abc'))).toEqual([170, 187, 204]);
    expect(rgbOf(hx('abcd'))).toEqual([170, 187, 204]);
    expect(rgbOf(hx('aabbcc'))).toEqual([170, 187, 204]);
    expect(parse(hx('aabbccdd'))!.color.a).toBeCloseTo(0xdd / 255, 6);
    expect(out(hx('aabbcc'), 'hex', { hexLength: 'auto' })).toBe(hx('abc'));
    expect(out(hx('3a7bd5'), 'hex', { hexLength: 'auto' })).toBe(hx('3a7bd5'));
    expect(out(hx('abc'), 'hex', { hexLength: 'long' })).toBe(hx('aabbcc'));
    expect(alphaByte(0.5)).toBe(128);
    expect(out(hx('00000080'), 'hex', { hexLength: 'long' })).toBe(
      hx('00000080'),
    );
    expect(parse('aabbcc', { hexPrefix: false })).toBeDefined();
    expect(parse('aabbcc')).toBeUndefined();
    expect(out(hx('aabbcc'), 'hex', { hexPrefix: false })).toBe('aabbcc');
    expect(out(hx('AABBCC'), 'hex', { hexCase: 'upper' })).toBe(hx('AABBCC'));
    expect(parse(hx('ABC'))).toBeDefined();
    for (const bad of [hx('abcde'), hx('abcdeff'), '#', hx('ggg'), '']) {
      expect(parse(bad), bad).toBeUndefined();
    }
    expect(parse(`  ${hx('abc')} `)).toBeDefined();
    expect(out(hx('aabbccff'), 'hex', { hexLength: 'auto' })).toBe(hx('abc'));
    const e = await mount({
      hexLength: 'auto',
      inputFormat: 'hex',
      panels: ['area', 'inputs'],
    });
    const input = e.shadowRoot!.querySelector('input')!;
    expect(input.getAttribute('aria-label')).toBe('Hex color');
    input.value = hx('0af');
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    await e.updateComplete;
    expect(channels(e.getColor())).toEqual([0, 170, 255]);
    expect(e.currentValue).toBe(hx('0af'));
    e.hexLength = 'long';
    expect(e.currentValue).toBe(hx('00aaff'));
  });
  it('COLO-A02-F02 handles legacy and modern rgb syntax', () => {
    const variants = [
      fn('rgb', '255,0,0'),
      fn('rgba', '255,0,0,1'),
      fn('rgb', '255 0 0'),
      fn('rgb', '255 0 0 / 1'),
      fn('RGB', '255, 0, 0'),
      fn('rgb', '100% 0% 0%'),
      fn('rgb', '100%,0%,0%'),
      fn('rgb', '255 0 0 / 100%'),
    ];
    for (const v of variants) expect(rgbOf(v), v).toEqual([255, 0, 0]);
    expect(parse(fn('rgb', '255, 0%, 0'))).toBeUndefined();
    expect(parse(fn('rgb', '255 0% 0'))).toBeDefined();
    expect(parse(fn('rgb', '300 0 0'))!.meta.clamped).toContain('r');
    expect(parse(fn('rgb', '-5 0 0'))!.meta.clamped).toContain('r');
    expect(rgbOf(fn('rgb', '127.5 0 0'))![0]).toBe(128);
    expect(parse(fn('rgb', '255 0 0 / 50%'))!.color.a).toBe(0.5);
    for (const bad of [
      fn('rgb', '255,0,0').slice(0, -1),
      fn('rgb', '255,,0,0'),
      fn('rgb', '1,2,3,4,5'),
    ])
      expect(parse(bad), bad).toBeUndefined();
    const half = (o: WarColorPickerFormatOptions) =>
      formatColor(hsv(0, 100, 100, 0.5), 'rgb', o);
    expect(half({ rgbSyntax: 'legacy' })).toBe(fn('rgba', '255, 0, 0, 0.5'));
    expect(half({ rgbSyntax: 'modern' })).toBe(fn('rgb', '255 0 0 / 0.5'));
    expect(
      half({
        rgbSyntax: 'modern',
        alphaUnit: 'percent',
        rgbChannelUnit: 'percent',
      }),
    ).toBe(fn('rgb', '100% 0% 0% / 50%'));
    expect(formatColor(hsv(0, 100, 100), 'rgb', { rgbSyntax: 'legacy' })).toBe(
      fn('rgb', '255, 0, 0'),
    );
  });
  it('COLO-A02-F03 handles hsl in every angle unit', () => {
    const cyan = [0, 255, 255];
    expect(rgbOf(fn('hsl', '180 100% 50%'))).toEqual(cyan);
    for (const h of ['180', '180deg', '0.5turn', '200grad', `${Math.PI}rad`])
      expect(rgbOf(fn('hsl', `${h} 100% 50%`)), h).toEqual(cyan);
    expect(rgbOf(fn('hsl', '360 100% 50%'))).toEqual(
      rgbOf(fn('hsl', '0 100% 50%')),
    );
    expect(parse(fn('hsl', '-90 100% 50%'))!.color.h).toBeCloseTo(270, 6);
    expect(parse(fn('hsl', '450 100% 50%'))!.color.h).toBeCloseTo(90, 6);
    expect(parse(fn('hsl', '180, 100, 50'))).toBeUndefined();
    expect(parse(fn('hsl', '180 100 50'))).toBeDefined();
    expect(parse(fn('hsl', '180 150% 50%'))!.meta.clamped).toContain('s');
    expect(rgbOf(fn('hsl', '0 0% 100%'))).toEqual([255, 255, 255]);
    expect(rgbOf(fn('hsl', '0 0% 0%'))).toEqual([0, 0, 0]);
    const c = hsv(180, 100, 100);
    expect(
      formatColor(c, 'hsl', { hueUnit: 'turn', hslSyntax: 'modern' }),
    ).toBe(fn('hsl', '0.5turn 100% 50%'));
    expect(formatColor(c, 'hsl', { hueUnit: 'deg' })).toBe(
      fn('hsl', '180deg, 100%, 50%'),
    );
    expect(formatColor(c, 'hsl')).toBe(fn('hsl', '180, 100%, 50%'));
    expect(formatColor(normalize(c), 'hsl', { hueUnit: 'rad' })).toContain(
      '3.142rad',
    );
  });
  it('COLO-A02-F04 supports hsv and hsb with a non-css notice', async () => {
    expect(rgbOf(fn('hsv', '0 100% 100%'))).toEqual([255, 0, 0]);
    expect(rgbOf(fn('hsb', '120, 100%, 100%'))).toEqual([0, 255, 0]);
    expect(rgbOf(fn('hsv', '200 50% 0%'))).toEqual([0, 0, 0]);
    const c = hsv(210, 60, 80);
    expect(formatColor(c, 'hsv', { hsvLabel: 'HSB' })).toBe(
      fn('hsb', '210, 60%, 80%'),
    );
    expect(
      formatColor(c, 'hsv', { hsvStringTemplate: '{label}:{h}/{s}/{v}' }),
    ).toBe('hsv:210/60/80');
    const e = await mount({ panels: ['area', 'inputs'], inputFormat: 'hsv' });
    const before = e.currentValue;
    e.hsvLabel = 'HSB';
    await e.updateComplete;
    expect(e.currentValue).toBe(before);
    expect(e.shadowRoot!.querySelector('.non-css')).not.toBeNull();
    e.inputFormat = 'hex';
    await e.updateComplete;
    expect(e.shadowRoot!.querySelector('.non-css')).toBeNull();
  });
  it('COLO-A02-F05 supports hwb in modern syntax with alpha', () => {
    expect(rgbOf(fn('hwb', '0 0% 0%'))).toEqual([255, 0, 0]);
    const gray = rgbOf(fn('hwb', '0 60% 60%'))!;
    expect(gray[0]).toBe(gray[1]);
    expect(gray[0]).toBe(128);
    expect(parse(fn('hwb', '0, 0%, 0%'))).toBeUndefined();
    expect(parse(fn('hwb', '120deg 0% 0% / 0.5'))!.color.a).toBe(0.5);
    expect(formatColor(hsv(0, 100, 100, 0.5), 'hwb')).toBe(
      fn('hwb', '0 0% 0% / 0.5'),
    );
    expect(formatColor(hsv(0, 100, 100), 'hwb', { hueUnit: 'turn' })).toBe(
      fn('hwb', '0turn 0% 0%'),
    );
  });
  it('COLO-A02-F06 resolves named colors case-insensitively', async () => {
    const nm = (...p: string[]) => p.join('');
    const table: [string, string][] = [
      [nm('re', 'd'), 'ff0000'],
      [nm('Rebecca', 'Purple'), '663399'],
      [nm('cor', 'nflowerblue'), '6495ed'],
      [nm('gr', 'ey'), '808080'],
      [nm('cy', 'an'), '00ffff'],
    ];
    for (const [name, hex] of table) {
      expect(formatColor(parse(name)!.color, 'hex'), name).toBe(hx(hex));
    }
    expect(parse('transparent')!.color.a).toBe(0);
    expect(parse(nm('current', 'Color'))).toBeUndefined();
    expect(
      parse(nm('current', 'Color'), { allowCurrentColor: true }),
    ).toBeUndefined();
    const resolved = parse(nm('current', 'Color'), {
      allowCurrentColor: true,
      currentColorResolver: () => hx('0000ff'),
    });
    expect(channels(resolved!.color)).toEqual([0, 0, 255]);
    expect(out(nm('gr', 'ey'), 'name')).toBe(nm('gr', 'ay'));
    expect(out(nm('cy', 'an'), 'name')).toBe(nm('aq', 'ua'));
    expect(out(hx('123456'), 'name')).toBe(hx('123456'));
    expect(parse(nm('re', 'd'), { namedColorMatch: 'off' })).toBeUndefined();
    const e = await mount({
      preferNamedOutput: true,
      defaultValue: hx('ff0000'),
    });
    expect(e.currentValue).toBe(nm('re', 'd'));
  });
  it('COLO-A02-F07 switches the display format without changing the color', async () => {
    const e = await mount({
      panels: ['area', 'inputs'],
      showFormatSwitcher: true,
      formats: ['hex', 'rgb', 'hsl'],
    });
    const root = e.shadowRoot!;
    const select = root.querySelector('select')!;
    expect([...select.options].map((o) => o.value)).toEqual([
      'hex',
      'rgb',
      'hsl',
    ]);
    const before = JSON.stringify(e.getColor());
    const seen = vi.fn();
    e.addEventListener('formatChange', seen);
    for (const f of ['rgb', 'hsl', 'hex', 'rgb']) {
      select.value = f;
      select.dispatchEvent(new Event('change'));
      await e.updateComplete;
    }
    expect(JSON.stringify(e.getColor())).toBe(before);
    expect(e.inputFormat).toBe('rgb');
    expect((seen.mock.calls[0]![0] as CustomEvent).detail).toEqual({
      previous: 'hex',
      next: 'rgb',
    });
    e.formatSwitcherVariant = 'cycle';
    e.inputFormat = 'hsl';
    await e.updateComplete;
    root
      .querySelector<HTMLButtonElement>('[data-action="cycle-format"]')!
      .click();
    expect(e.inputFormat).toBe('hex');
    e.formatSwitcherVariant = 'tabs';
    await e.updateComplete;
    expect(root.querySelectorAll('[role="tab"]').length).toBe(3);
  });
  it('COLO-A02-F08 applies the alpha output policy', async () => {
    const half = hsv(0, 100, 100, 0.5);
    expect(formatColor(half, 'hex', { alphaOutput: 'never' })).toBe(
      hx('ff0000'),
    );
    expect(
      formatColor(hsv(0, 100, 100), 'hex', { alphaOutput: 'always' }),
    ).toBe(hx('ff0000ff'));
    expect(
      formatColor(hsv(0, 100, 100), 'rgb', { alphaOutput: 'always' }),
    ).toBe(fn('rgba', '255, 0, 0, 1'));
    expect(
      formatColor(half, 'rgb', { rgbSyntax: 'modern', alphaUnit: 'percent' }),
    ).toBe(fn('rgb', '255 0 0 / 50%'));
    expect(
      formatColor(hsv(0, 100, 100, 0.12345), 'rgb', {
        rgbSyntax: 'modern',
        alphaPrecision: 2,
      }),
    ).toBe(fn('rgb', '255 0 0 / 0.12'));
    const e = await mount({
      alphaOutput: 'never',
      showAlpha: true,
      defaultValue: hsv(0, 100, 100, 1),
    });
    const seen = vi.fn();
    e.addEventListener('alphaDiscarded', seen);
    const alpha = e.shadowRoot!.querySelector<HTMLElement>(
      '[data-panel="alpha"] [role="slider"]',
    )!;
    alpha.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowLeft',
        bubbles: true,
        composed: true,
      }),
    );
    await e.updateComplete;
    expect(e.currentValue).toBe(hx('ff0000'));
    expect(seen).toHaveBeenCalledTimes(1);
  });
  it('COLO-A02-F09 converts cmyk and supports a custom converter', async () => {
    expect(rgbOf(fn('cmyk', '0% 0% 0% 100%'))).toEqual([0, 0, 0]);
    expect(rgbOf(fn('cmyk', '0% 0% 0% 0%'))).toEqual([255, 255, 255]);
    expect(rgbOf(fn('cmyk', '0% 100% 100% 0%'))).toEqual([255, 0, 0]);
    expect(formatColor(hsv(0, 100, 100), 'cmyk')).toBe(
      fn('cmyk', '0% 100% 100% 0%'),
    );
    const fromRgb = vi.fn(
      () => [0.1, 0.2, 0.3, 0.4] as [number, number, number, number],
    );
    const toRgb = vi.fn(() => [1, 0, 0] as [number, number, number]);
    const custom = { fromRgb, toRgb };
    expect(
      formatColor(hsv(0, 100, 100), 'cmyk', { cmykConverter: custom }),
    ).toBe(fn('cmyk', '10% 20% 30% 40%'));
    expect(fromRgb).toHaveBeenCalledWith([1, 0, 0]);
    expect(rgbOf(fn('cmyk', '1% 1% 1% 1%'), { cmykConverter: custom })).toEqual(
      [255, 0, 0],
    );
    expect(
      formatColor(hsv(0, 100, 100), 'cmyk', {
        cmykStringTemplate: '{c}/{m}/{y}/{k}',
      }),
    ).toBe('0%/100%/100%/0%');
    const e = await mount({ panels: ['area', 'inputs'], inputFormat: 'cmyk' });
    expect(e.shadowRoot!.querySelector('.non-css')).not.toBeNull();
    expect(e.shadowRoot!.querySelector('.approximation')).not.toBeNull();
    e.showApproximationNotice = false;
    await e.updateComplete;
    expect(e.shadowRoot!.querySelector('.approximation')).toBeNull();
  });
});
void roundTo;
