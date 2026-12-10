import { afterEach, describe, expect, it, vi } from 'vitest';
import { fileName } from './bar-chart-export.js';
import { mount } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

const rows = {
  data: [
    { month: 'Jan', sales: 1234.5 },
    { month: 'Feb', sales: -7.25 },
  ],
};

describe('localized export', () => {
  it('messages.export.* override the toolbar and the announcements', async () => {
    const chart = await mount({
      ...rows,
      locale: 'fr-FR',
      toolbar: { items: [{ id: 'png' }] },
      messages: { 'export.png': 'Image PNG', 'export.exported': 'Exporté' },
    });
    await vi.dynamicImportSettled();
    await chart.updateComplete;
    const button = chart.shadowRoot!.querySelector('.war-toolbar button')!;
    expect(
      button.textContent.trim() + (button.getAttribute('aria-label') ?? ''),
    ).toContain('Image PNG');
    await chart.exportChart('json').catch(() => undefined);
    expect(chart.notice).toBe('Exporté');
  });
  it('a locale without a message falls back to English and reports it once', async () => {
    const seen = vi.fn();
    const chart = await mount({ ...rows, locale: 'ja-JP' });
    chart.addEventListener('war-message-missing', (e) => {
      seen((e as CustomEvent<{ key: string }>).detail.key);
    });
    await chart.exportChart('json').catch(() => undefined);
    await chart.exportChart('json').catch(() => undefined);
    expect(chart.notice).toBe('Exported');
    expect(seen.mock.calls.filter(([key]) => key === 'exported')).toHaveLength(
      1,
    );
  });
  it('csv valueMode picks raw, formatted or locale numbers', async () => {
    const make = (valueMode: string) =>
      mount({
        ...rows,
        locale: 'fr-FR',
        exportOptions: { csv: { valueMode } },
      });
    expect((await make('raw')).toCSV()).toContain('1234.5');
    expect((await make('locale')).toCSV()).toContain('1 234,5');
    const formatted = (await make('formatted')).toCSV();
    expect(formatted).not.toContain('1234.5');
  });
  it('file names use a locale-neutral ISO date', () => {
    expect(
      fileName({}, 'Ventas', 'csv', new Date('2026-12-10T10:00:00Z')),
    ).toBe('Ventas-2026-12-10.csv');
  });
  it('rtl locales mirror the toolbar', async () => {
    const chart = await mount({
      ...rows,
      locale: 'ar-EG',
      textDirection: 'auto',
      toolbar: { items: ['png'], position: 'start' },
    });
    await vi.dynamicImportSettled();
    await chart.updateComplete;
    expect(
      chart
        .shadowRoot!.querySelector('.war-toolbar')!
        .classList.contains('right'),
    ).toBe(true);
  });
});
