/** Optional parts asked for at creation must be there at the first `updateComplete`. */
import { afterEach, expect, it } from 'vitest';
import { WarFunnelChart } from './war-funnel-chart.js';

afterEach(() => document.body.replaceChildren());

it('draws dropoff, connectors, notes, segments and fitted labels on the first render', async () => {
  const chart = new WarFunnelChart();
  Object.assign(chart, {
    data: [
      { label: 'A very long stage name that cannot fit', value: 200, parts: { web: 120, app: 80 } },
      { label: 'Pay', value: 25, parts: { web: 25 } },
    ],
    compareData: [{ label: 'Pay', value: 50 }],
    noAnimation: true,
    dropoff: true,
    connectors: true,
    segmentsField: 'parts',
    annotations: [{ key: 'Pay', text: 'note' }],
    labelOverflow: 'tooltip',
    width: 120,
  });
  document.body.append(chart);
  await chart.updateComplete;
  const count = (part: string) => chart.shadowRoot!.querySelectorAll(`[part="${part}"]`).length;
  expect(count('dropoff')).toBe(1);
  expect(count('connector')).toBe(1);
  expect(count('segment')).toBe(3);
  expect(count('annotation')).toBe(1);
  expect(count('ghost')).toBe(1);
  expect(count('stage-label')).toBeLessThan(2);
});
