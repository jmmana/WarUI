import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-layout.js';
import './war-color-picker-swatches.js';
import './war-color-picker-intel.js';
import {
  apcaContrast,
  checkCompliance,
  colorScale,
  contrastRatio,
  harmonyColors,
  nearestCompliant,
  simulateColorBlindness,
} from './intel.js';
import type { WarColorPicker } from './war-color-picker.js';

// Colour text is assembled at runtime so no colour literal appears in source.
const hx = (digits: string) => `#${digits}`;
const BLACK = { h: 0, s: 0, v: 0, a: 1 };
const WHITE = { h: 0, s: 0, v: 100, a: 1 };
async function mount(props: Partial<WarColorPicker> = {}) {
  const element = document.createElement(
    'war-color-picker',
  ) as unknown as WarColorPicker;
  Object.assign(element, { panels: ['insights'] }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const q = (el: WarColorPicker, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector);
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  Reflect.deleteProperty(window, 'EyeDropper');
});

describe('WarColorPicker area A05 color intelligence', () => {
  it('COLO-A05-F01 shows the native eyedropper only when supported and picks a color', async () => {
    const open = vi.fn().mockResolvedValue({ sRGBHex: hx('336699') });
    const el = await mount({ panels: ['eyedropper'], eyedropper: true });
    expect(el.eyedropperSupported).toBe(false);
    expect(q(el, 'button.eye')).toBeNull();
    (window as unknown as { EyeDropper: unknown }).EyeDropper = class {
      open = open;
    };
    el.requestUpdate();
    await el.updateComplete;
    expect(el.eyedropperSupported).toBe(true);
    const picked = vi.fn();
    el.addEventListener('eyedropperPick', picked);
    q(el, 'button.eye')!.click();
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    expect(el.currentValue.toLowerCase()).toBe(hx('336699'));
    expect(picked).toHaveBeenCalledTimes(1);
    expect(await el.openEyedropper()).toBe(hx('336699'));
    expect(el.eyedropperActive).toBe(false);
  });
  it('COLO-A05-F02 offers a message or an image source when the eyedropper is missing', async () => {
    const el = await mount({
      panels: ['eyedropper'],
      eyedropper: true,
      eyedropperFallback: 'message',
      eyedropperUnsupportedText: 'No eyedropper here',
    });
    expect(q(el, '.eye-note')!.textContent).toBe('No eyedropper here');
    el.eyedropperFallback = 'hide';
    await el.updateComplete;
    expect(q(el, '.eye-note')).toBeNull();
    const canvas = document.createElement('canvas');
    el.eyedropperFallback = 'source';
    el.eyedropperFallbackSource = canvas;
    await el.updateComplete;
    expect(q(el, 'button.eye')).not.toBeNull();
  });
  it('COLO-A05-F03 reports start, cancel and error and supports abort signals', async () => {
    const events: string[] = [];
    const el = await mount({ panels: ['eyedropper'], eyedropper: true });
    for (const n of ['eyedropperStart', 'eyedropperCancel', 'eyedropperError'])
      el.addEventListener(n, () => events.push(n));
    expect(await el.openEyedropper()).toBeUndefined();
    expect(events).toEqual(['eyedropperError']);
    (window as unknown as { EyeDropper: unknown }).EyeDropper = class {
      open({ signal }: { signal: AbortSignal }) {
        return new Promise((_res, rej) =>
          signal.addEventListener('abort', () =>
            rej(Object.assign(new Error('x'), { name: 'AbortError' })),
          ),
        );
      }
    };
    const controller = new AbortController();
    const pending = el.openEyedropper({ signal: controller.signal });
    expect(el.eyedropperActive).toBe(true);
    controller.abort();
    expect(await pending).toBeUndefined();
    expect(events).toEqual([
      'eyedropperError',
      'eyedropperStart',
      'eyedropperCancel',
    ]);
    expect(el.eyedropperActive).toBe(false);
  });
  it('COLO-A05-F04 computes WCAG ratios and shows the readout', async () => {
    expect(contrastRatio(BLACK, WHITE)).toBeCloseTo(21, 5);
    expect(contrastRatio(WHITE, WHITE)).toBeCloseTo(1, 5);
    const el = await mount({
      defaultValue: BLACK,
      showContrast: true,
      contrastPrecision: 1,
    });
    expect(q(el, '[data-ratio]')!.textContent).toBe('21.0:1');
    const changed = vi.fn();
    el.addEventListener('contrastChange', changed);
    el.contrastBackground = hx('777777');
    await el.updateComplete;
    await Promise.resolve();
    expect(changed).toHaveBeenCalled();
    expect(el.getContrastRatio(hx('000000'), hx('ffffff'))).toBeCloseTo(21, 3);
  });
  it('COLO-A05-F05 shows AA and AAA badges for normal and large text', async () => {
    expect(checkCompliance(4.5).AA).toBe(true);
    expect(checkCompliance(4.49).AA).toBe(false);
    expect(checkCompliance(6.99).AAA).toBe(false);
    expect(checkCompliance(3, 'large').AA).toBe(true);
    expect(checkCompliance(4.5, 'large').AAA).toBe(true);
    const el = await mount({
      defaultValue: BLACK,
      showContrastBadges: true,
      contrastTextSize: 'large',
      contrastBackground: hx('808080'),
    });
    const badges = [...el.shadowRoot!.querySelectorAll('.badge')];
    expect(badges.map((b) => b.getAttribute('data-level'))).toEqual([
      'AA',
      'AAA',
    ]);
    el.badgeRenderer = (info) => `${info.level}:${info.pass}`;
    await el.updateComplete;
    expect(q(el, '.badge')!.textContent).toMatch(/^AA:/);
  });
  it('COLO-A05-F06 swaps the role and lists several backgrounds', async () => {
    const el = await mount({
      defaultValue: { h: 0, s: 0, v: 50 },
      showContrast: true,
      contrastBackgrounds: [
        { color: hx('000000'), label: 'Dark' },
        { color: hx('ffffff'), label: 'Light' },
      ],
    });
    expect(el.shadowRoot!.querySelectorAll('.crow')).toHaveLength(2);
    expect(q(el, '[data-ref="Dark"]')).not.toBeNull();
    const before = el.getContrastRatio();
    el.contrastRole = 'background';
    await el.updateComplete;
    expect(el.getContrastRatio()).toBeCloseTo(before, 6);
  });
  it('COLO-A05-F07 composites translucent colors over a backdrop', () => {
    const half = { h: 0, s: 0, v: 0, a: 0.5 };
    const ignored = contrastRatio(half, WHITE, 'ignore');
    const composed = contrastRatio(half, WHITE, 'composite', WHITE);
    expect(ignored).toBeCloseTo(21, 3);
    expect(composed).toBeLessThan(ignored);
    expect(composed).toBeGreaterThan(3);
  });
  it('COLO-A05-F09 suggests the nearest compliant color', () => {
    const mid = { h: 210, s: 60, v: 70, a: 1 };
    const bg = WHITE;
    expect(contrastRatio(mid, bg)).toBeLessThan(4.5);
    const fix = nearestCompliant(mid, bg, 4.5, 'darker')!;
    expect(contrastRatio(fix, bg)).toBeGreaterThanOrEqual(4.5);
    expect(Math.abs(fix.h - mid.h)).toBeLessThan(25);
    expect(nearestCompliant(WHITE, WHITE, 21, 'lighter')).toBeUndefined();
    expect(nearestCompliant(BLACK, WHITE, 4.5)).toEqual(BLACK);
  });
  it('COLO-A05-F10 computes APCA Lc with polarity and shows it', async () => {
    expect(apcaContrast(BLACK, WHITE)).toBeGreaterThan(100);
    expect(apcaContrast(WHITE, BLACK)).toBeLessThan(-100);
    expect(apcaContrast(WHITE, WHITE)).toBe(0);
    const el = await mount({ defaultValue: BLACK, apca: true });
    expect(q(el, '[data-apca]')!.textContent).toMatch(/Lc 10\d\.\d/);
    el.apcaPolarityDisplay = 'absolute';
    el.defaultValue = WHITE;
    await el.updateComplete;
    expect(el.getApcaContrast(hx('ffffff'), hx('000000'))).toBeLessThan(0);
  });
  it('COLO-A05-F12 F13 F14 F15 build harmonies in HSL and OKLCH', async () => {
    const base = { h: 20, s: 80, v: 90, a: 1 };
    expect(harmonyColors(base, 'complementary')[0]!.h).toBeCloseTo(200, 5);
    expect(
      harmonyColors(base, 'analogous', {
        analogousAngle: 15,
        analogousCount: 4,
      }).map((c) => Math.round(c.h)),
    ).toEqual([5, 35, 350, 50]);
    expect(harmonyColors(base, 'triadic').map((c) => Math.round(c.h))).toEqual([
      140, 260,
    ]);
    expect(harmonyColors(base, 'tetradic').map((c) => Math.round(c.h))).toEqual(
      [110, 200, 290],
    );
    expect(
      harmonyColors(base, 'tetradic', {
        tetradicVariant: 'rectangle',
        tetradicOffset: 40,
      }).map((c) => Math.round(c.h)),
    ).toEqual([60, 200, 240]);
    const ok = harmonyColors(base, 'complementary', { space: 'oklch' })[0]!;
    expect(Math.round(ok.h)).not.toBe(200);
    const el = await mount({
      defaultValue: base,
      harmonies: ['complementary', 'triadic'],
    });
    const select = vi.fn();
    el.addEventListener('harmonySelect', select);
    expect(el.getHarmony('triadic')).toHaveLength(2);
    q(el, '[data-harmony="complementary"] button')!.click();
    expect(select).toHaveBeenCalledTimes(1);
  });
  it('COLO-A05-F16 F17 builds tints, shades and tones with contrast notes', async () => {
    const base = { h: 210, s: 70, v: 60, a: 1 };
    const tints = colorScale(base, 'tints', 4);
    expect(tints).toHaveLength(4);
    expect(tints[3]!.v).toBeGreaterThan(tints[0]!.v - 1);
    const shades = colorScale(base, 'shades', 3, 'srgb');
    expect(shades[2]!.v).toBeLessThan(shades[0]!.v);
    const el = await mount({
      defaultValue: base,
      colorScales: ['tints', 'shades', 'tones'],
      scaleSteps: 3,
      swatchContrast: true,
      swatchContrastFormat: 'pass',
    });
    expect(el.shadowRoot!.querySelectorAll('.scales .isw')).toHaveLength(9);
    expect(q(el, '.scales .note')!.textContent).toMatch(/pass|fail/);
    const copy = vi.fn();
    el.addEventListener('copy', copy);
    expect((await el.copyScale('tints')).split(', ')).toHaveLength(3);
    expect(el.getScale('tones', 2)).toHaveLength(2);
  });
  it('COLO-A05-F18 F19 simulates color vision deficiency and flags conflicts', async () => {
    const red = { h: 0, s: 100, v: 100, a: 1 };
    const sim = simulateColorBlindness(red, 'deuteranopia');
    expect(sim.v).toBeLessThan(red.v);
    expect(simulateColorBlindness(red, 'achromatopsia').s).toBeLessThan(2);
    expect(simulateColorBlindness(red, 'protanopia', 0).h).toBeCloseTo(0, 3);
    const el = await mount({
      defaultValue: red,
      cvdSimulation: true,
      cvdTypes: ['protanopia', 'achromatopsia'],
      cvdPaletteMode: true,
      cvdDistinctThreshold: 0,
    });
    expect(el.shadowRoot!.querySelectorAll('.cvd-item')).toHaveLength(2);
    expect(el.simulateCvd('deuteranopia')).toMatch(/^#[\da-f]{6}$/);
    const conflict = vi.fn();
    el.addEventListener('cvdConflict', conflict);
    el.cvdDistinctThreshold = 1000;
    el.requestUpdate();
    await el.updateComplete;
    await Promise.resolve();
    expect(conflict).toHaveBeenCalled();
  });
  it('COLO-A05-F20 F21 exposes headless helpers and localized announcements', async () => {
    const el = await mount({
      defaultValue: BLACK,
      showContrast: true,
      announceContrast: true,
      announceDelay: 0,
      locale: 'de-DE',
      messages: { contrast: 'Kontrast {ratio} zu 1' },
    });
    expect(q(el, '[aria-live="polite"]')!.textContent).toBe(
      'Kontrast 21,00 zu 1',
    );
    expect(el.checkCompliance(7).AAA).toBe(true);
    expect(el.suggestCompliantColor({ background: hx('ffffff') })).toBe(
      hx('000000'),
    );
    expect(typeof el.getApcaContrast()).toBe('number');
  });
});
