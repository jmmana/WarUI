import { afterEach, describe, expect, it } from 'vitest';
import { all, mount } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

const desc = (chart: Awaited<ReturnType<typeof mount>>) =>
  chart.shadowRoot!.querySelector('desc')!.textContent!;

describe('localized accessible text', () => {
  it('the summary uses catalog templates with formatted values and a custom template wins', async () => {
    const en = await mount({ locale: 'en-US' });
    expect(desc(en)).toContain('Grouped vertical bar chart. 3 categories.');
    const es = await mount({ locale: 'es-MX' });
    expect(desc(es)).toContain(
      'Gráfico de barras vertical agrupado. 3 categorías.',
    );
    const own = await mount({
      messages: { chartSummary: '{categories} bars, top {highest}' },
    });
    expect(desc(own)).toContain('3 bars, top 80');
  });
  it('bar names follow barDescription and ariaLabel names the chart', async () => {
    const chart = await mount({
      messages: { barDescription: '{series} in {category} is {value}' },
      ariaLabel: 'Sales chart',
    });
    expect(all(chart, '.bar')[0]!.getAttribute('aria-label')).toBe(
      'Value in Jan is 40',
    );
    expect(chart.shadowRoot!.querySelector('title')!.textContent).toBe(
      'Sales chart',
    );
  });
  it('the accessible table is hidden visually, translated, and carries lang and dir', async () => {
    const chart = await mount({
      accessibleTable: true,
      locale: 'ar-EG',
      messages: { category: 'الفئة' },
    });
    const holder = chart.shadowRoot!.querySelector('.visually-hidden')!;
    expect(holder.getAttribute('lang')).toBe('ar-EG');
    expect(holder.getAttribute('dir')).toBe('rtl');
    expect(holder.querySelector('th')!.textContent!.trim()).toBe('الفئة');
    const plain = await mount({});
    expect(plain.shadowRoot!.querySelector('.visually-hidden')).toBeNull();
  });
});
