import { afterEach, describe, expect, it, vi } from 'vitest';
import { physicalSide } from './bar-chart-i18n.js';
import { all, mount } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('logical placement', () => {
  it('maps start and end to the physical side by direction and leaves left and right alone', () => {
    expect(physicalSide('end', false)).toBe('right');
    expect(physicalSide('end', true)).toBe('left');
    expect(physicalSide('start', false)).toBe('left');
    expect(physicalSide('start', true)).toBe('right');
    expect(physicalSide('left', true)).toBe('left');
    expect(physicalSide('top', true)).toBe('top');
  });
  it('the legend at end sits right in ltr and left in rtl; physical right never mirrors', async () => {
    const ltr = await mount({ legend: { position: 'end' } });
    expect(ltr.dataset.legend).toBe('right');
    const rtl = await mount({
      legend: { position: 'end' },
      textDirection: 'rtl',
    });
    expect(rtl.dataset.legend).toBe('left');
    const fixed = await mount({
      legend: { position: 'right' },
      textDirection: 'rtl',
    });
    expect(fixed.dataset.legend).toBe('right');
  });
  it('the toolbar position mirrors but its tab order stays logical', async () => {
    const make = (textDirection: 'ltr' | 'rtl') =>
      mount({
        textDirection,
        toolbar: { items: ['png', 'csv'], position: 'start' },
      });
    const ltr = await make('ltr');
    const rtl = await make('rtl');
    await vi.dynamicImportSettled();
    await ltr.updateComplete;
    await rtl.updateComplete;
    expect(all(ltr, '.war-toolbar')[0]!.classList.contains('left')).toBe(true);
    expect(all(rtl, '.war-toolbar')[0]!.classList.contains('right')).toBe(true);
    const order = (c: typeof ltr) =>
      all(c, '.war-toolbar button').map(
        (b) => b.getAttribute('data-tool') ?? b.textContent,
      );
    expect(order(rtl)).toEqual(order(ltr));
  });
});
