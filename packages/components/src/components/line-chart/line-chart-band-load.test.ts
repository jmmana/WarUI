import { afterEach, describe, expect, it } from 'vitest';
import './war-line-chart.js';

afterEach(() => (document.body.innerHTML = ''));

describe('a banded series before its code arrives', () => {
  it('LINE-A04-F17 redraws a few times, not once for every row', async () => {
    const chart = document.createElement('war-line-chart');
    let updates = 0;
    const element = chart as unknown as {
      updated: (this: unknown, changed: unknown) => void;
    };
    const proto = Object.getPrototypeOf(element) as typeof element;
    element.updated = function (changed) {
      updates += 1;
      proto.updated.call(this, changed);
    };
    Object.assign(chart, {
      label: 'Load',
      width: 420,
      data: Array.from({ length: 60 }, (_, i) => ({
        category: `c${i}`,
        m: 5,
        lo: 4,
        hi: 6,
      })),
      series: [{ id: 'm', yField: 'm', band: { low: 'lo', high: 'hi' } }],
    });
    document.body.append(chart);
    for (let i = 0; i < 40; i += 1) {
      await chart.updateComplete;
      await new Promise((r) => setTimeout(r, 5));
    }
    expect(chart.shadowRoot!.querySelector('path.band')).not.toBeNull();
    expect(chart.shadowRoot!.querySelector('tbody')!.textContent).toContain(
      '–',
    );
    expect(updates).toBeLessThan(12);
  });
});
