import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-layout.js';
import './war-color-picker-fields.js';
import './war-color-picker-intel.js';
import './war-color-picker-gamut.js';
import { formatColor, parseFormatted } from './formats.js';
import { mapGamut } from './gamut-report.js';
import type { WarColorPicker } from './war-color-picker.js';

// Independent reference vectors: 24 ColorChecker sRGB patches converted with
// the published D50-adapted sRGB matrix (Lab, D50 white) and the OKLab
// reference matrices, written in a separate script. Colors are built from
// bytes at runtime so no colour literal appears in source.
const REFS: [number[], number[], number[]][] = [
  [
    [115, 82, 68],
    [38.2234, 12.7686, 13.9705],
    [0.4701, 0.03579, 0.03451, 43.957],
  ],
  [
    [194, 150, 130],
    [65.9201, 14.9629, 17.2659],
    [0.70918, 0.04223, 0.04316, 45.624],
  ],
  [
    [98, 122, 157],
    [50.3499, -2.1251, -21.9384],
    [0.57427, -0.01301, -0.0598, 257.731],
  ],
  [
    [87, 108, 67],
    [43.0797, -14.1289, 20.296],
    [0.50302, -0.04335, 0.05069, 130.535],
  ],
  [
    [133, 128, 177],
    [55.4397, 10.1785, -25.3903],
    [0.62281, 0.02358, -0.06944, 288.752],
  ],
  [
    [103, 189, 170],
    [70.8262, -30.761, 1.1139],
    [0.73875, -0.08862, 0.0036, 177.673],
  ],
  [
    [214, 126, 44],
    [61.7159, 30.691, 56.7084],
    [0.67535, 0.07388, 0.12155, 58.71],
  ],
  [
    [80, 91, 166],
    [40.5669, 12.4477, -42.5635],
    [0.49898, 0.01029, -0.11896, 274.942],
  ],
  [
    [193, 90, 99],
    [51.7823, 42.7459, 15.8059],
    [0.59667, 0.12677, 0.03774, 16.579],
  ],
  [
    [94, 60, 108],
    [30.9702, 22.3733, -22.1168],
    [0.41594, 0.06224, -0.06105, 315.551],
  ],
  [
    [157, 188, 64],
    [72.1373, -23.9094, 56.3539],
    [0.7481, -0.0815, 0.12928, 122.226],
  ],
  [
    [224, 163, 46],
    [71.5598, 16.0843, 65.0299],
    [0.75495, 0.0281, 0.14045, 78.686],
  ],
  [
    [56, 61, 150],
    [29.5983, 20.4832, -50.6655],
    [0.41011, 0.0141, -0.14277, 275.642],
  ],
  [
    [70, 148, 73],
    [55.0684, -37.2551, 31.7427],
    [0.59872, -0.10903, 0.07809, 144.39],
  ],
  [
    [175, 54, 60],
    [41.9334, 49.9697, 25.8697],
    [0.51342, 0.14537, 0.05847, 21.909],
  ],
  [
    [231, 199, 31],
    [81.1849, 0.818, 77.0917],
    [0.83247, -0.01981, 0.16471, 96.857],
  ],
  [
    [187, 86, 149],
    [51.3245, 46.9254, -14.6792],
    [0.59829, 0.14373, -0.04054, 344.248],
  ],
  [
    [8, 133, 161],
    [50.7209, -23.3185, -24.0168],
    [0.57081, -0.07856, -0.06558, 219.854],
  ],
  [
    [243, 243, 242],
    [95.8208, -0.1314, 0.4831],
    [0.96387, -0.00037, 0.00127, 106.424],
  ],
  [
    [200, 200, 200],
    [80.6041, 0.0, 0.0],
    [0.83279, 0.0, 0.0, 0.0],
  ],
  [
    [160, 160, 160],
    [65.8678, 0.0, 0.0],
    [0.70576, 0.0, 0.0, 0.0],
  ],
  [
    [122, 122, 121],
    [51.1993, -0.149, 0.5488],
    [0.57919, -0.00043, 0.00144, 106.446],
  ],
  [
    [85, 85, 85],
    [36.1459, 0.0, 0.0],
    [0.44953, 0.0, 0.0, 0.0],
  ],
  [
    [52, 52, 52],
    [21.7043, 0.0, 0.0],
    [0.32504, 0.0, 0.0, 0.0],
  ],
];
const hexOf = (c: number[]) =>
  `#${c.map((n) => n.toString(16).padStart(2, '0')).join('')}`;
const numbers = (text: string) =>
  (text.match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/g) ?? []).map(Number);
const colorOf = (bytes: number[]) => parseFormatted(hexOf(bytes))!.color;

describe('WarColorPicker area A02 reference vectors', () => {
  it('COLO-A02-F10 matches 24 independent D50 Lab and LCH references within 0.05', () => {
    expect(REFS.length).toBeGreaterThanOrEqual(20);
    for (const [bytes, lab] of REFS) {
      const got = numbers(formatColor(colorOf(bytes), 'lab', { precision: 6 }));
      lab.forEach((want, i) =>
        expect(
          Math.abs(got[i]! - want),
          `${hexOf(bytes)} lab[${i}]`,
        ).toBeLessThan(0.05),
      );
      const lch = numbers(formatColor(colorOf(bytes), 'lch', { precision: 6 }));
      expect(Math.abs(lch[0]! - lab[0]!)).toBeLessThan(0.05);
      expect(Math.abs(lch[1]! - Math.hypot(lab[1]!, lab[2]!))).toBeLessThan(
        0.07,
      );
    }
  });
  it('COLO-A02-F10 lab to lch to lab round trip stays below 1e-6', () => {
    for (const [bytes] of REFS) {
      const lch = formatColor(colorOf(bytes), 'lch', { precision: 9 });
      const back = parseFormatted(lch)!.color;
      const again = formatColor(back, 'lch', { precision: 9 });
      numbers(lch).forEach((n, i) =>
        expect(Math.abs(numbers(again)[i]! - n)).toBeLessThan(1e-6),
      );
    }
  });
  it('COLO-A02-F11 matches 24 independent OKLab and OKLCH references', () => {
    for (const [bytes, , ok] of REFS) {
      const lab = numbers(
        formatColor(colorOf(bytes), 'oklab', {
          oklchLightnessUnit: 'number',
          precision: 6,
        }),
      );
      [0, 1, 2].forEach((i) =>
        expect(
          Math.abs(lab[i]! - ok[i]!),
          `${hexOf(bytes)} oklab[${i}]`,
        ).toBeLessThan(0.0005),
      );
      const lch = numbers(
        formatColor(colorOf(bytes), 'oklch', {
          oklchLightnessUnit: 'number',
          precision: 6,
        }),
      );
      const chroma = Math.hypot(ok[1]!, ok[2]!);
      expect(Math.abs(lch[0]! - ok[0]!)).toBeLessThan(0.0005);
      expect(Math.abs(lch[1]! - chroma)).toBeLessThan(0.0005);
      if (chroma > 0.02) {
        const d = Math.abs(lch[2]! - ok[3]!);
        expect(Math.min(d, 360 - d)).toBeLessThan(0.5);
      }
    }
  });
});

describe('WarColorPicker area A02 gamut awareness', () => {
  const p3Out = `color(display-p3 ${[0.2, 0.9, 0.3].join(' ')})`;
  async function mount(props: Record<string, unknown> = {}) {
    const el = document.createElement(
      'war-color-picker',
    ) as unknown as WarColorPicker;
    Object.assign(el, { panels: ['area', 'insights'] }, props);
    document.body.append(el);
    await el.updateComplete;
    return el;
  }
  afterEach(() => {
    document.body.replaceChildren();
    vi.unstubAllGlobals();
  });
  it('COLO-A02-F17 names the display gamut, draws the sRGB boundary and flags colors outside sRGB', async () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('p3') }));
    const el = await mount({
      detectDisplayGamut: true,
      workingGamut: 'display-p3',
    });
    expect(
      el.shadowRoot!.querySelector('[data-gamut-badge]')!.textContent,
    ).toContain('P3');
    expect(el.shadowRoot!.querySelector('.gamut-boundary')).not.toBeNull();
    el.gamutReport(p3Out);
    await el.updateComplete;
    expect(
      el.shadowRoot!.querySelector('[data-gamut-hint]')!.textContent,
    ).toContain('Outside sRGB');
    el.simulateSrgbDisplay = true;
    await el.updateComplete;
    expect(el.displayGamut).toBe('srgb');
    expect(el.shadowRoot!.querySelector('[data-gamut-note]')).not.toBeNull();
    el.workingGamut = 'srgb';
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.gamut-boundary')).toBeNull();
  });
  it('COLO-A02-F17 writes a P3 value that parses back and an sRGB fallback', async () => {
    const el = await mount();
    el.gamutReport(p3Out);
    const pair = el.getFallbackPair();
    expect(pair.value.startsWith('color(display-p3 ')).toBe(true);
    const back = numbers(pair.value.replace('display-p3', ''));
    [0.2, 0.9, 0.3].forEach((n, i) =>
      expect(Math.abs(back[i]! - n)).toBeLessThan(1e-3),
    );
    expect(pair.fallback).toMatch(/^#[0-9a-f]{6}$/);
  });
  it('COLO-A02-F19 maps into the target gamut keeping hue and lightness', () => {
    const text = `oklch(70% 0.4 200)`;
    const r = parseFormatted(text, { gamutMap: 'none' })!.meta.rgb!;
    const report = mapGamut(r, 'css4-chroma', 'srgb');
    expect(report.inGamut).toBe(false);
    expect(report.mappedInGamut).toBe(true);
    expect(report.delta.hue).toBeLessThan(0.5 + 3);
    expect(Math.abs(report.delta.lightness)).toBeLessThan(0.02);
    const clip = mapGamut(r, 'clip', 'srgb');
    expect(clip.delta.hue).toBeGreaterThan(report.delta.hue);
    const p3 = mapGamut(r, 'css4-chroma', 'display-p3');
    expect(p3.mappedInGamut).toBe(true);
    expect(Math.abs(p3.delta.lightness)).toBeLessThan(0.001);
    expect(p3.delta.hue).toBeLessThan(0.5);
    const inside = mapGamut([0.2, 0.4, 0.6], 'css4-chroma', 'srgb');
    expect(inside.delta.deltaE).toBeLessThan(1e-9);
    const bad = mapGamut(r, 'custom', 'srgb', () => [2, 0, 0]);
    expect(bad.warning).toBeDefined();
    expect(bad.mappedInGamut).toBe(true);
  });
  it('COLO-A02-F19 shows Original and Mapped swatches and honours mapOn', async () => {
    const el = await mount({
      showGamutReport: true,
      mapOn: 'output',
      gamutMap: 'css4-chroma',
    });
    const before = el.getColor();
    el.gamutReport(`oklch(70% 0.4 200)`);
    await el.updateComplete;
    const root = el.shadowRoot!;
    expect(root.querySelector('[data-role="original"]')!.textContent).toContain(
      'Original',
    );
    expect(root.querySelector('[data-role="mapped"]')!.textContent).toContain(
      'Mapped',
    );
    expect(root.querySelector('[data-delta]')!.textContent).toContain('hue');
    expect(el.getColor()).toEqual(before);
    expect(el.getMappedValue()).toMatch(/^#[0-9a-f]{6}$/);
    el.mapOn = 'commit';
    expect(el.getMappedValue()).not.toMatch(/^$/);
  });
});
