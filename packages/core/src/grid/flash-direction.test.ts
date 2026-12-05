import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCellFlasher, type FlashPaint } from './cell-flash.js';
import { cellFlashCss, paintFlashElement } from './cell-flash-dom.js';
import {
  computeFlashDirection,
  createFlashStyler,
  createFlashNumberParser,
} from './flash-direction.js';

beforeEach(() => vi.useFakeTimers());

function run(
  styler: ReturnType<typeof createFlashStyler>,
  previousValue: unknown,
  value: unknown,
) {
  const painted: FlashPaint[] = [];
  const flasher = createCellFlasher({
    enableCellChangeFlash: true,
    prefersReducedMotion: () => false,
    style: styler,
    paint: (p) => p && painted.push(p),
  });
  const started = flasher.cellChanged({
    rowId: 'a',
    columnId: 'p',
    previousValue,
    value,
  });
  return { started, paint: painted[0] };
}

describe('flash direction', () => {
  it('computes direction from numeric old and new values', () => {
    expect(computeFlashDirection(1, 2)).toBe('up');
    expect(computeFlashDirection(5, 2)).toBe('down');
    expect(computeFlashDirection(-1, -3)).toBe('down');
    expect(computeFlashDirection('10', '12')).toBe('up');
  });

  it('falls back to neutral for non-numeric values', () => {
    expect(computeFlashDirection('a', 'b')).toBe('neutral');
    expect(computeFlashDirection(1, 'n/a')).toBe('neutral');
    expect(computeFlashDirection({}, 3)).toBe('neutral');
  });

  it('treats null to a number as neutral', () => {
    expect(computeFlashDirection(null, 5)).toBe('neutral');
    expect(computeFlashDirection(undefined, 5)).toBe('neutral');
  });

  it('suppresses a flash when values are equal after parsing', () => {
    expect(computeFlashDirection('1.0', 1)).toBe('equal');
    const r = run(createFlashStyler(), '1.0', '1');
    expect(r.started).toBe(false);
  });

  it('reads locale formatted numbers', () => {
    const de = createFlashNumberParser('de');
    expect(de('1.234,5')).toBe(1234.5);
    expect(de('abc')).toBeNaN();
    const en = createFlashNumberParser('en');
    expect(en('$1,234.50')).toBe(1234.5);
    expect(computeFlashDirection('1.234,5', '1.300,0', de)).toBe('up');
    const fr = createFlashNumberParser('fr');
    expect(fr('1 234,5')).toBe(1234.5);
  });

  it('indicator glyphs carry hidden accessible text', () => {
    const up = run(createFlashStyler({ showChangeIndicator: true }), 1, 2);
    expect(up.paint?.indicator).toEqual({ glyph: '▲', text: 'increased' });
    const down = run(createFlashStyler({ showChangeIndicator: true }), 2, 1);
    expect(down.paint?.indicator).toEqual({ glyph: '▼', text: 'decreased' });
    const neutral = run(
      createFlashStyler({ showChangeIndicator: true }),
      'a',
      'b',
    );
    expect(neutral.paint?.indicator).toBeUndefined();
    const el = document.createElement('td');
    paintFlashElement(el, up.paint);
    const glyph = el.querySelector('[aria-hidden="true"]');
    expect(glyph?.textContent).toBe('▲');
    expect(el.querySelector('.war-flash-hidden')?.textContent).toBe(
      'increased',
    );
    expect(el.getAttribute('data-war-flash')).toBe('up');
    paintFlashElement(el, undefined);
    expect(el.querySelector('.war-flash-indicator')).toBeNull();
  });

  it('indicator text can be localised and is off by default', () => {
    const r = run(
      createFlashStyler({
        showChangeIndicator: true,
        labels: { increased: 'subio' },
      }),
      1,
      2,
    );
    expect(r.paint?.indicator?.text).toBe('subio');
    expect(run(createFlashStyler(), 1, 2).paint?.indicator).toBeUndefined();
  });

  it('flashDirection false keeps one neutral style', () => {
    expect(
      run(createFlashStyler({ flashDirection: false }), 1, 2).paint?.direction,
    ).toBe('neutral');
  });

  it('custom class rules override the default style', () => {
    const rule = vi.fn(({ direction }: { direction: string }) =>
      direction === 'up' ? ['my-up'] : 'my-down',
    );
    const up = run(createFlashStyler({ flashClassRules: rule }), 1, 2);
    expect(up.paint).toMatchObject({ custom: true, classes: ['my-up'] });
    const el = document.createElement('td');
    paintFlashElement(el, up.paint);
    expect(el.classList.contains('my-up')).toBe(true);
    expect(el.getAttribute('data-war-flash')).toBe('custom');
    paintFlashElement(el, undefined);
    expect(el.classList.contains('my-up')).toBe(false);
    const down = run(createFlashStyler({ flashClassRules: rule }), 2, 1);
    expect(down.paint?.classes).toEqual(['my-down']);
    const none = run(
      createFlashStyler({ flashClassRules: () => undefined }),
      1,
      2,
    );
    expect(none.paint?.custom).toBe(false);
  });

  it('theme tokens style the flash from CSS alone', () => {
    expect(cellFlashCss).toContain('--war-flash-up');
    expect(cellFlashCss).toContain('--war-flash-down');
    const el = document.createElement('td');
    paintFlashElement(el, run(createFlashStyler(), 1, 2).paint);
    expect(el.getAttribute('data-war-flash')).toBe('up');
  });
});
