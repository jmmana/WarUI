import { afterEach, describe, expect, it } from 'vitest';
import { fitLabel } from './funnel-metrics.js';
import { WarFunnelChart } from './war-funnel-chart.js';

const long = [
  { label: 'Visitors who opened the pricing page', value: 900 },
  { label: 'Paying customers after thirty days', value: 300 },
];
async function mount(props: Partial<WarFunnelChart> = {}) {
  const element = new WarFunnelChart();
  Object.assign(element, { data: long, noAnimation: true, width: 260 }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const labels = (e: WarFunnelChart) => [
  ...e.shadowRoot!.querySelectorAll<SVGTextElement>('[part="stage-label"]'),
];
afterEach(() => document.body.replaceChildren());

describe('label fitting (FUNN-A03-F03)', () => {
  it('leaves a label that fits and applies each strategy', () => {
    expect(fitLabel('Short', 200, ['truncate']).by).toBe('');
    const text = 'A rather long stage name';
    expect(fitLabel(text, 120, ['shrink']).scale).toBeLessThan(1);
    expect(fitLabel(text, 60, ['shrink'])).toMatchObject({ by: '', scale: 1 });
    const cut = fitLabel(text, 60, ['truncate']);
    expect(cut.text.endsWith('…')).toBe(true);
    expect(cut.text.length * 12 * 0.6).toBeLessThanOrEqual(60 + 12);
    expect(fitLabel(text, 60, ['outside']).outside).toBe(true);
    expect(fitLabel(text, 60, ['tooltip']).hidden).toBe(true);
  });
  it('tries the strategies in the given order', () => {
    const text = 'A rather long stage name';
    expect(fitLabel(text, 60, ['shrink', 'truncate']).by).toBe('truncate');
    expect(fitLabel(text, 60, ['truncate', 'outside']).by).toBe('truncate');
    expect(fitLabel(text, 60, ['outside', 'truncate']).by).toBe('outside');
  });
  it('does nothing without a strategy', async () => {
    const chart = await mount();
    expect(labels(chart)[0]!.textContent).toContain(
      'Visitors who opened the pricing page',
    );
  });
  it('truncates and keeps the full text in a title', async () => {
    const chart = await mount({ labelOverflow: 'truncate' });
    const text = labels(chart).at(-1)!;
    expect(text.textContent).toContain('…');
    expect(text.querySelector('title')!.textContent).toContain(
      'Paying customers after thirty days',
    );
  });
  it('shrinks the font', async () => {
    const chart = await mount({ labelOverflow: 'shrink', width: 240 });
    expect(labels(chart)[0]!.getAttribute('font-size')).toMatch(/em$/);
  });
  it('moves labels outside with leader lines, and can drop the lines', async () => {
    const chart = await mount({ labelOverflow: 'outside' });
    expect(chart.shadowRoot!.querySelectorAll('[part="leader"]').length).toBe(
      2,
    );
    expect(labels(chart)[0]!.getAttribute('text-anchor')).toBe('end');
    chart.leaderLines = false;
    await chart.updateComplete;
    expect(chart.shadowRoot!.querySelectorAll('[part="leader"]').length).toBe(
      0,
    );
  });
  it('hides labels but keeps them in the tooltip text and the data table', async () => {
    const chart = await mount({ labelOverflow: 'tooltip', table: 'visible' });
    expect(labels(chart)).toHaveLength(0);
    expect(
      chart.shadowRoot!.querySelector('.mark title')!.textContent,
    ).toContain('Visitors');
    expect(chart.shadowRoot!.querySelector('table')!.textContent).toContain(
      'Visitors who opened',
    );
    expect(
      chart.shadowRoot!.querySelector('.mark')!.getAttribute('aria-label'),
    ).toContain('Visitors');
  });
});
