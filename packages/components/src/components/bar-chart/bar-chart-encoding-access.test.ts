import { afterEach, describe, expect, it } from 'vitest';
import { all, mount } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

const base = {
  data: [
    { month: 'a', sales: 90 },
    { month: 'b', sales: 50 },
    { month: 'c', sales: 20 },
  ],
  encoding: {
    bands: [
      { from: 0, to: 40, color: 'var(--war-color-danger)', label: 'Low' },
      { from: 40, color: 'var(--war-color-success)', label: 'Healthy' },
    ],
    top: { count: 1 },
  },
};

describe('accessible encoding', () => {
  it('bar names carry the class label and the formatter can override them', async () => {
    const chart = await mount(base);
    expect(all(chart, '.bar')[2]!.getAttribute('aria-label')).toContain('Low');
    const own = await mount({
      ...base,
      ariaLabelFormatter: () => 'custom name',
    });
    expect(all(own, '.bar')[0]!.getAttribute('aria-label')).toBe('custom name');
  });
  it('the description summarises the encoding in brief and verbose forms', async () => {
    const brief = await mount({ ...base, ariaEncodingSummary: 'brief' });
    const text = brief.shadowRoot!.querySelector('desc')!.textContent!;
    expect(text).toContain('3 color classes, top 1 highlighted');
    const verbose = await mount({ ...base, ariaEncodingSummary: 'verbose' });
    const long = verbose.shadowRoot!.querySelector('desc')!.textContent!;
    expect(long).toContain('Healthy');
    expect(long).toContain('Low');
    const own = await mount({
      ...base,
      ariaEncodingSummary: true,
      encodingDescription: 'Traffic light colouring',
    });
    expect(own.shadowRoot!.querySelector('desc')!.textContent).toContain(
      'Traffic light colouring',
    );
    const off = await mount(base);
    expect(off.shadowRoot!.querySelector('desc')!.textContent).not.toContain(
      'Encoding',
    );
  });
  it('the data table lists the encoding columns', async () => {
    const chart = await mount({
      ...base,
      dataTableView: true,
      showDataTable: true,
    });
    const heads = all(chart, 'th[scope="col"]').map((h) =>
      h.textContent!.trim(),
    );
    expect(heads).toEqual(expect.arrayContaining(['Class', 'Emphasis']));
    const cells = all(chart, 'tbody tr')[2]!.textContent!;
    expect(cells).toContain('Low');
    const plain = await mount({ ...base, showDataTable: true });
    expect(
      all(plain, 'th[scope="col"]').map((h) => h.textContent!.trim()),
    ).not.toContain('Class');
  });
  it('forced colors keep the classes apart with patterns and outlines', async () => {
    const chart = await mount({
      ...base,
      forcedColors: { simulate: true, strategy: 'both' },
    });
    expect(chart.hasAttribute('data-forced-colors')).toBe(true);
    const fills = all(chart, '.bar').map((b) => b.getAttribute('style')!);
    expect(fills.some((f) => f.includes('url(#'))).toBe(true);
    expect(fills.some((f) => f.includes('stroke-width:2'))).toBe(true);
    const system = await mount({
      ...base,
      forcedColors: { simulate: true, strategy: 'system' },
    });
    expect(
      all(system, '.bar').every(
        (b) => !b.getAttribute('style')!.includes('url(#'),
      ),
    ).toBe(true);
  });
});
