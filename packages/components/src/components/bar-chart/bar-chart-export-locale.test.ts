import { afterEach, describe, expect, it } from 'vitest';
import { mount } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

const props = {
  data: [
    { month: 'Jan', sales: 1234.5 },
    { month: 'Feb', sales: -7.25 },
  ],
  messages: { 'header.month': 'Mes', 'header.Value': 'Valor' },
};

describe('locale-aware csv', () => {
  it('writes raw numbers with a comma delimiter by default in en', async () => {
    const chart = await mount({ ...props, locale: 'en-US' });
    expect(chart.exportCSV()).toBe('month,Value\r\nJan,1234.5\r\nFeb,-7.25');
  });
  it('auto delimiter becomes ; when the decimal separator is a comma', async () => {
    const chart = await mount({ ...props, locale: 'fr-FR' });
    expect(chart.exportCSV({ localeNumbers: true }).split('\r\n')[0]).toBe(
      'month;Value',
    );
    expect(chart.exportCSV({ localeNumbers: true })).toContain(
      'Jan;1\u202f234,5',
    );
    expect(chart.exportCSV({ localeNumbers: true })).toContain('-7,25');
    expect(chart.exportCSV({ localeNumbers: false })).toContain('Jan;1234.5');
  });
  it('an explicit delimiter or tab wins over auto', async () => {
    const chart = await mount({ ...props, locale: 'fr-FR' });
    expect(chart.exportCSV({ delimiter: ',' }).split('\r\n')[0]).toBe(
      'month,Value',
    );
    expect(chart.exportCSV({ delimiter: 'tab' }).split('\r\n')[0]).toBe(
      'month\tValue',
    );
  });
  it('headers come from the catalog only when translation is on', async () => {
    const chart = await mount({ ...props, locale: 'en-US' });
    expect(chart.exportCSV({ translateHeaders: true }).split('\r\n')[0]).toBe(
      'Mes,Valor',
    );
    expect(chart.exportCSV().split('\r\n')[0]).toBe('month,Value');
  });
});
