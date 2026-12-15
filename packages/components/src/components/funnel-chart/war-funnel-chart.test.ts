import { afterEach, describe, expect, it } from 'vitest';
import {
  conversionPValue,
  funnelFromEvents,
  funnelMetrics,
} from './funnel-metrics.js';
import { WarFunnelChart } from './war-funnel-chart.js';

const data = [
  { label: 'Visit', value: 200 },
  { label: 'Cart', value: 100 },
  { label: 'Pay', value: 25 },
];

async function mount(props: Partial<WarFunnelChart> = {}) {
  const element = new WarFunnelChart();
  Object.assign(element, { data, noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => document.body.replaceChildren());

describe('funnel metrics', () => {
  it('computes shares, steps and losses', () => {
    const stages = data.map((d) => ({ ...d, key: d.label }));
    expect(funnelMetrics(stages)[2]).toMatchObject({
      ofFirst: 12.5,
      step: 25,
      lost: 75,
    });
  });
  it('counts ordered events per user', () => {
    const events = [
      { user: 'a', step: 'pay', time: 2 },
      { user: 'a', step: 'view', time: 1 },
      { user: 'b', step: 'pay', time: 1 },
    ];
    expect(
      funnelFromEvents(events, ['view', 'pay']).map((s) => s.value),
    ).toEqual([1, 1]);
  });
  it('tests two conversion rates', () => {
    expect(conversionPValue(50, 100, 50, 100)).toBeCloseTo(1, 2);
    expect(conversionPValue(80, 100, 50, 100)).toBeLessThan(0.001);
  });
});

describe('war-funnel-chart', () => {
  it('names stages with their rates and flags the bottleneck', async () => {
    const chart = await mount({ bottleneck: 40 });
    expect(
      [...chart.shadowRoot!.querySelectorAll('.mark')]
        .at(-1)!
        .getAttribute('aria-label'),
    ).toBe('Pay: 25, 12.5% of first, 25% of previous, bottleneck');
    expect(chart.getTotals()).toEqual({
      entered: 200,
      completed: 25,
      lost: 175,
    });
    expect(await chart.toCSV()).toContain('Cart,100,50,50,100');
  });

  it('forecasts later stages and shows a range', async () => {
    const chart = await mount();
    expect(chart.forecast('Cart', 80).map((s) => s.value)).toEqual([
      200, 160, 40,
    ]);
    chart.stages = [1, 2];
    await chart.updateComplete;
    expect(chart.getMetrics()[0]!.ofFirst).toBe(100);
  });

  it('reports stages that grow', async () => {
    const chart = await mount({
      data: [
        ['a', 1],
        ['b', 2],
      ],
    });
    expect(chart.getWarnings()).toEqual(['b: larger than the stage before']);
  });
});
