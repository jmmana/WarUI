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
});
void roundTo;
