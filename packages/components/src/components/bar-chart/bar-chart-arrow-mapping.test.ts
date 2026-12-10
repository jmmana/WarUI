import { afterEach, describe, expect, it, vi } from 'vitest';
import { all, mount } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

const press = (
  chart: Awaited<ReturnType<typeof mount>>,
  id: string,
  key: string,
) =>
  all(chart, `.bar[data-id="${id}"]`)[0]!.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true }),
  );

describe('direction-aware arrows', () => {
  it('visual mapping in rtl: ArrowLeft advances the logical index', async () => {
    const chart = await mount({ textDirection: 'rtl' });
    const seen = vi.fn();
    chart.addEventListener('war-focused-index-change', (e) => {
      seen((e as CustomEvent<unknown>).detail);
    });
    press(chart, '0-0', 'ArrowLeft');
    expect(seen).toHaveBeenCalledWith(
      expect.objectContaining({ index: 1, previous: 0 }),
    );
    press(chart, '1-0', 'ArrowRight');
    expect(seen).toHaveBeenLastCalledWith(
      expect.objectContaining({ index: 0 }),
    );
  });
  it('logical mapping keeps ArrowRight advancing in rtl and ltr is unchanged', async () => {
    const logical = await mount({
      textDirection: 'rtl',
      keyboard: { arrowMapping: 'logical' },
    });
    const seen = vi.fn();
    logical.addEventListener('war-focused-index-change', (e) => {
      seen((e as CustomEvent<unknown>).detail);
    });
    press(logical, '0-0', 'ArrowRight');
    expect(seen).toHaveBeenCalledWith(expect.objectContaining({ index: 1 }));
    const ltr = await mount({});
    const ltrSeen = vi.fn();
    ltr.addEventListener('war-focused-index-change', (e) => {
      ltrSeen((e as CustomEvent<unknown>).detail);
    });
    press(ltr, '0-0', 'ArrowRight');
    expect(ltrSeen).toHaveBeenCalledWith(expect.objectContaining({ index: 1 }));
  });
  it('Home focuses logical index 0 in both directions and horizontal bars use vertical arrows', async () => {
    const rtl = await mount({ textDirection: 'rtl' });
    const seen = vi.fn();
    rtl.addEventListener('war-focused-index-change', (e) => {
      seen((e as CustomEvent<unknown>).detail);
    });
    press(rtl, '2-0', 'Home');
    expect(seen).toHaveBeenCalledWith(expect.objectContaining({ index: 0 }));
    const horizontal = await mount({
      textDirection: 'rtl',
      orientation: 'horizontal',
    });
    const hSeen = vi.fn();
    horizontal.addEventListener('war-focused-index-change', (e) => {
      hSeen((e as CustomEvent<unknown>).detail);
    });
    press(horizontal, '0-0', 'ArrowDown');
    expect(hSeen).toHaveBeenCalledWith(expect.objectContaining({ index: 1 }));
  });
});
