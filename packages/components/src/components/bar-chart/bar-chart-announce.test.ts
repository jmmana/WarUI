import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from './bar-chart-test-kit.js';

beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }));
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('announcements during animation', () => {
  it('announceChanges debounces a burst into one announcement with the custom formatter', async () => {
    const chart = await mount({
      accessibility: {
        announceChanges: true,
        announceDebounce: 200,
        announceFormatter: (c: { categories: number }) =>
          `${c.categories} bars now`,
      },
    });
    await vi.dynamicImportSettled();
    await chart.updateComplete;
    const seen: unknown[] = [];
    chart.addEventListener('war-announce', (e) =>
      seen.push((e as CustomEvent<unknown>).detail),
    );
    for (const n of [1, 2, 3]) {
      chart.data = [
        { month: 'a', sales: n },
        { month: 'b', sales: n + 1 },
      ];
      await chart.updateComplete;
    }
    vi.advanceTimersByTime(150);
    expect(seen).toHaveLength(0);
    vi.advanceTimersByTime(100);
    expect(seen).toEqual([{ text: '2 bars now' }]);
  });
});
