import { afterEach, describe, expect, it } from 'vitest';
import { all, mount } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

const rows = [
  { month: 'a', sales: 50 },
  { month: 'b', sales: -30 },
];
const labels = (extra: object) => ({
  position: 'inside-end',
  ...extra,
});

describe('contrast-aware labels', () => {
  it('autoContrast marks inside labels for colouring and false does not', async () => {
    const on = await mount({
      data: rows,
      dataLabels: labels({ autoContrast: true }),
    });
    expect(all(on, '.value-label[data-auto]').length).toBeGreaterThan(0);
    const off = await mount({
      data: rows,
      dataLabels: labels({ autoContrast: false }),
    });
    expect(all(off, '.value-label[data-auto]')).toHaveLength(0);
  });
  it('an explicit colour wins over autoContrast', async () => {
    const chart = await mount({
      data: rows,
      dataLabels: labels({
        autoContrast: true,
        style: { color: 'var(--war-color-primary)' },
      }),
    });
    expect(all(chart, '.value-label[data-auto]')).toHaveLength(0);
  });
  it('style(datum, context) overrides labels per datum', async () => {
    const chart = await mount({
      data: rows,
      dataLabels: labels({
        style: (_datum: unknown, ctx: { value: number }) =>
          ctx.value < 0 ? { fontWeight: '900' } : undefined,
      }),
    });
    const [first, second] = all(chart, '.value-label');
    expect(first!.style.fontWeight).toBe('');
    expect(second!.style.fontWeight).toBe('900');
  });
  it('labels on patterned bars get a halo', async () => {
    const chart = await mount({
      data: rows,
      series: [{ key: 'sales', pattern: 'dots' }],
      dataLabels: labels({ autoContrast: true, contrastTarget: 7 }),
    });
    const text = all(chart, '.value-label')[0]!;
    expect(text.style.paintOrder).toBe('stroke');
    expect(text.style.stroke).not.toBe('');
  });
});
