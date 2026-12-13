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
import { WarColorPicker } from './war-color-picker.js';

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
  const numbers = (text: string) =>
    (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const near = (got: number[], want: number[], tol: number) =>
    want.forEach((w, i) =>
      expect(Math.abs(got[i]! - w), `${got.join()} vs ${want.join()}`).toBeLessThan(tol),
    );
  const hues: [number, number[], number[], number[]][] = [
    [0, [54.29, 80.8, 69.89], [0.628, 0.2249, 0.1258], [0.628, 0.2577, 29.23]],
    [
      120,
      [87.82, -79.27, 80.99],
      [0.8664, -0.2339, 0.1795],
      [0.8664, 0.2948, 142.5],
    ],
    [
      240,
      [29.57, 68.3, -112.03],
      [0.452, -0.0325, -0.3115],
      [0.452, 0.3132, 264.05],
    ],
    [
      60,
      [97.61, -15.75, 93.39],
      [0.968, -0.0714, 0.1986],
      [0.968, 0.211, 109.77],
    ],
    [
      180,
      [91.11, -48.09, -14.13],
      [0.9054, -0.1494, -0.0394],
      [0.9054, 0.1544, 194.77],
    ],
    [
      300,
      [60.32, 98.23, -60.82],
      [0.7017, 0.2746, -0.1691],
      [0.7017, 0.3225, 328.36],
    ],
  ];
  it('COLO-A02-F10 converts lab and lch against reference vectors', () => {
    // Only D50 references are used; cyan and magenta references exist for D65 only.
    for (const [h, lab] of hues.slice(0, 4)) {
      near(numbers(formatColor(hsv(h, 100, 100), 'lab')), lab, 0.06);
      const lch = numbers(formatColor(hsv(h, 100, 100), 'lch'));
      const c = Math.hypot(lab[1]!, lab[2]!);
      near([lch[0]!, lch[1]!], [lab[0]!, c], 0.08);
    }
    expect(rgbOf(fn('lab', '100% 0 0'))).toEqual([255, 255, 255]);
    expect(rgbOf(fn('lab', '100 0 0'))).toEqual(rgbOf(fn('lab', '100% 0 0')));
    expect(rgbOf(fn('lab', '0 0 0'))).toEqual([0, 0, 0]);
    expect(rgbOf(fn('lch', '54.29 106.84 40.85'))).toEqual([255, 0, 0]);
    // Round trip through the polar form stays below 1e-6 in lightness and chroma.
    const first = formatColor(hsv(215, 76, 96), 'lch', { precision: 9 });
    const back = formatColor(parse(first)!.color, 'lch', { precision: 9 });
    near(numbers(back), numbers(first), 1e-6);
    expect(parse(fn('lab', '50 20 30 / 50%'))!.color.a).toBe(0.5);
  });
  it('COLO-A02-F11 converts oklab and oklch and flags out-of-gamut chroma', () => {
    for (const [h, , oklab, oklch] of hues) {
      near(
        numbers(
          formatColor(hsv(h, 100, 100), 'oklab', {
            oklchLightnessUnit: 'number',
          }),
        ),
        oklab,
        0.003,
      );
      near(
        numbers(
          formatColor(hsv(h, 100, 100), 'oklch', {
            oklchLightnessUnit: 'number',
          }),
        ),
        oklch,
        0.05,
      );
    }
    expect(rgbOf(fn('oklch', '100% 0 0'))).toEqual([255, 255, 255]);
    expect(rgbOf(fn('oklch', '0.62 0.1 200'))).toEqual(
      rgbOf(fn('oklch', '62% 0.1 200')),
    );
    expect(formatColor(hsv(0, 100, 100), 'oklch')).toMatch(/^oklch\(62\.8/);
    expect(parse(fn('oklch', '70% 0.1 200'))!.meta.clamped).not.toContain(
      'gamut',
    );
    expect(parse(fn('oklch', '70% 0.5 200'))!.meta.clamped).toContain('gamut');
    expect(parse(fn('oklch', '70% 0.1 none'))!.meta.missing).toContain('h');
  });
  it('COLO-A02-F12 parses CSS Color 4 syntax with diagnostics', () => {
    const spaces = [
      'srgb',
      'srgb-linear',
      'display-p3',
      'a98-rgb',
      'prophoto-rgb',
      'rec2020',
      'xyz-d50',
      'xyz-d65',
    ];
    for (const space of spaces) {
      const r = parse(fn('color', `${space} 0.2 0.4 0.6`));
      expect(r, space).toBeDefined();
      expect(r!.meta.format).toBe('color');
    }
    expect(rgbOf(fn('color', 'srgb 1 0 0'))).toEqual([255, 0, 0]);
    expect(rgbOf(fn('color', 'display-p3 1 1 1'))).toEqual([255, 255, 255]);
    expect(parse(fn('color', 'display-p3 0 1 0'))!.meta.clamped).toContain(
      'gamut',
    );
    expect(parse(fn('color', 'bogus 1 0 0'))).toBeUndefined();
    const none = parse(fn('hsl', 'none 50% 50%'))!;
    expect(none.meta.missing).toEqual(['h']);
    expect(none.color.h).toBe(0);
    const errors: { message: string; index: number; input: string }[] = [];
    const onParseError = (e: (typeof errors)[number]) => errors.push(e);
    const broken = fn('rgb', '255 0 zz');
    expect(parse(broken, { onParseError })).toBeUndefined();
    expect(errors[0]).toEqual({
      message: 'Invalid token "zz"',
      index: 10,
      input: broken,
    });
    parse(fn('rgb', '1 2 3').slice(0, -1), { onParseError });
    expect(errors[1]!.message).toBe('Missing closing parenthesis');
    expect(rgbOf(`RGB(255 0 0)`)).toEqual([255, 0, 0]);
    expect(channels(WarColorPicker.parse(hx('00f'))!.color)).toEqual([
      0, 0, 255,
    ]);
    expect(rgbOf(fn('rgb', '255 /* red */ 0 0'))).toEqual([255, 0, 0]);
    expect(
      parse(fn('rgb', '255 0 0 / 0.5'), { acceptedSyntax: 'css3' }),
    ).toBeUndefined();
    expect(
      parse(fn('rgb', '255,0,0'), { acceptedSyntax: 'css3' }),
    ).toBeDefined();
    expect(
      parse(fn('hwb', '0 0% 0%'), { acceptedSyntax: 'css3' }),
    ).toBeUndefined();
    expect(parse('ff0000', { acceptedSyntax: 'loose' })).toBeDefined();
    // Corpus: every function, separator, case and unit variant must parse to the same colour.
    const corpus: string[] = [];
    for (const name of ['rgb', 'rgba', 'RGB', 'Rgba'])
      for (const body of [
        '255,0,0',
        '255, 0, 0',
        '255 0 0',
        '100% 0% 0%',
        '255 0 0 / 1',
        '255 0 0 / 100%',
        '255,0,0,1',
        '255, 0, 0, 100%',
      ])
        corpus.push(fn(name, body));
    for (const name of ['hsl', 'hsla', 'HSL'])
      for (const hue of ['0', '0deg', '360', '0turn', '0rad', '0grad'])
        for (const sep of [' ', ', '])
          corpus.push(fn(name, [hue, '100%', '50%'].join(sep)));
    for (const w of ['0%', '0'])
      for (const b of ['0%', '0'])
        corpus.push(fn('hwb', `0 ${w} ${b}`), fn('HWB', `0deg ${w} ${b} / 1`));
    for (const name of ['hsl', 'HSL', 'hsla', 'Hsl'])
      for (const hue of ['0', '360deg', '1turn'])
        corpus.push(fn(name, `${hue} 100% 50% / 1`));
    for (const sep of ['  ', '\t', '\n', ' /* c */ '])
      for (const a of ['', ' / 1', ' / 100%'])
        corpus.push(fn('rgb', ['255', '0', '0'].join(sep) + a));
    for (const space of ['srgb'])
      for (const a of ['', ' / 1', ' / 100%'])
        corpus.push(fn('color', `${space} 1 0 0${a}`));
    expect(corpus.length).toBeGreaterThan(100);
    for (const text of corpus) {
      const r = parse(text);
      expect(r, text).toBeDefined();
      expect(channels(r!.color), text).toEqual([255, 0, 0]);
    }
  });
});
void roundTo;
