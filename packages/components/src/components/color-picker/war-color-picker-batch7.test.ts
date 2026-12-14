import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-layout.js';
import './war-color-picker-intel.js';
import './war-color-picker-safe.js';
import { contrastRatio, apcaContrast } from './intel.js';
import {
  GRID,
  apcaTest,
  clampLc,
  contour,
  safeGrid,
  wcagTest,
} from './safe.js';
import type { WarColorPicker } from './war-color-picker.js';
import type { WarColorPickerValue } from './color.js';

/** `setColor` is the picker's private user-edit path; tests reach it through a structural view. */
const setColor = (el: WarColorPicker, value: WarColorPickerValue) =>
  (el as unknown as { setColor(value: WarColorPickerValue): void }).setColor(
    value,
  );

const BLACK = { h: 0, s: 0, v: 0, a: 1 };
const WHITE = { h: 0, s: 0, v: 100, a: 1 };
async function mount(props: Partial<WarColorPicker> = {}) {
  const element = document.createElement(
    'war-color-picker',
  ) as unknown as WarColorPicker;
  Object.assign(element, { panels: ['area', 'insights'] }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const q = (el: WarColorPicker, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector);
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker A05 contrast overlay', () => {
  it('COLO-A05-F08 every safe sample meets the threshold and unsafe ones do not', () => {
    const test = wcagTest(WHITE, 'AA');
    const [cols, rows] = GRID.medium;
    const grid = safeGrid(215, test, cols, rows);
    grid.forEach((line, r) =>
      line.forEach((safe, c) => {
        const color = {
          h: 215,
          s: ((c + 0.5) / cols) * 100,
          v: 100 - ((r + 0.5) / rows) * 100,
          a: 1,
        };
        expect(contrastRatio(color, WHITE) >= 4.5).toBe(safe);
      }),
    );
    expect(grid.flat().some(Boolean)).toBe(true);
    expect(grid.flat().some((x) => !x)).toBe(true);
  });
  it('COLO-A05-F08 contour edges separate safe from unsafe cells', () => {
    const grid = safeGrid(215, wcagTest(WHITE, 'AA'), 12, 8);
    expect(contour(grid).length).toBeGreaterThan(0);
    expect(contour([[true, true]])).toEqual([]);
    expect(contour([[true, false]])).toEqual([[1, 0, 1, 1]]);
  });
  it('COLO-A05-F08 adds a pointer-transparent aria-hidden canvas only when on', async () => {
    const el = await mount({ defaultValue: { h: 215, s: 70, v: 60 } });
    expect(q(el, '.safe-overlay')).toBeNull();
    el.contrastOverlay = true;
    await el.updateComplete;
    const canvas = q(el, '.safe-overlay');
    expect(canvas?.getAttribute('aria-hidden')).toBe('true');
    el.contrastOverlay = false;
    await el.updateComplete;
    expect(q(el, '.safe-overlay')).toBeNull();
  });
  it('COLO-A05-F08 hints inside or outside and the no-colors case', async () => {
    const el = await mount({
      contrastOverlay: true,
      defaultValue: { h: 215, s: 70, v: 30 },
    });
    expect(q(el, '[data-safe-hint]')?.textContent).toContain(
      'inside the WCAG AA safe region',
    );
    setColor(el, { h: 215, s: 10, v: 95 });
    await el.updateComplete;
    expect(q(el, '[data-safe-hint]')?.textContent).toContain('outside');
    el.contrastBackground = { h: 0, s: 0, v: 50 };
    el.contrastOverlayLevel = 'AAA';
    await el.updateComplete;
    expect(q(el, '[data-safe-hint]')?.textContent).toContain(
      'No compliant colors at this hue',
    );
  });
  it('COLO-A05-F11 apca test follows Lc and clamps custom targets', () => {
    expect(clampLc(200)).toBe(108);
    expect(clampLc(-4)).toBe(0);
    const test = apcaTest(WHITE, 75);
    expect(test(BLACK)).toBe(true);
    expect(Math.abs(apcaContrast(BLACK, WHITE))).toBeGreaterThan(75);
    expect(test({ h: 0, s: 0, v: 80, a: 1 })).toBe(false);
  });
  it('COLO-A05-F11 falls back to WCAG with a warning when apca is off', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await mount({
      contrastOverlay: true,
      contrastOverlayAlgorithm: 'apca',
    });
    expect(warn).toHaveBeenCalledOnce();
    expect(q(el, '[data-safe-hint]')?.textContent).toContain('WCAG');
  });
  it('COLO-A05-F11 uses APCA, shows a legend in compare mode and guidance chips', async () => {
    const el = await mount({
      apca: true,
      contrastOverlay: true,
      contrastOverlayAlgorithm: 'apca',
      contrastOverlayTarget: 75,
      contrastOverlayCompare: true,
      defaultValue: { h: 215, s: 70, v: 30 },
    });
    const text = q(el, '[data-safe-hint]')!.textContent;
    expect(text).toContain('APCA Lc 75');
    expect(q(el, '[data-legend]')?.textContent).toContain('Dashed line');
    const chips = el.shadowRoot!.querySelectorAll('.guidance');
    expect(chips.length).toBe(3);
    expect(chips[0]!.textContent).toContain('guidance');
    expect(text).not.toMatch(/conform/i);
  });
});
