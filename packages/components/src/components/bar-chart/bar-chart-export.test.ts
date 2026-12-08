import { afterEach, describe, expect, it, vi } from 'vitest';
import { all, mount, texts } from './bar-chart-test-kit.js';
import { fileName, toCsv } from './bar-chart-export.js';
import { dateLabel, pseudo, translate } from './bar-chart-i18n.js';

afterEach(() => (document.body.innerHTML = ''));

describe('export', () => {
  it('escapes formulas and delimiters', () => {
    const rows = [{ category: '=1+1', datum: {}, values: [-2, null] }];
    expect(toCsv(['m', 'a,b', 'c'], rows)).toBe('m,"a,b",c\r\n\'=1+1,-2,');
    expect(toCsv(['m'], [], { bom: true })).toBe('﻿m');
  });
  it('names files from the template', () => {
    expect(fileName({}, 'My chart', 'csv', new Date('2026-01-02'))).toBe(
      'My-chart-2026-01-02.csv',
    );
  });
  it('serialises data and the drawing, and can be cancelled', async () => {
    const chart = await mount({
      exportOptions: { toolbar: ['csv', 'png'], title: 'T' },
    });
    expect(chart.toCSV()).toContain('Jan,40');
    expect(JSON.parse(chart.toJSONText())).toHaveLength(3);
    expect(chart.toSVG()).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(chart.toSVG()).toContain('>T</text>');
    expect(all(chart, '[data-export]')).toHaveLength(2);
    chart.addEventListener('war-export', (e) => e.preventDefault());
    expect(await chart.exportChart('csv')).toBe(false);
  });
  it('downloads and reports the end', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:x');
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});
    const chart = await mount();
    const end = vi.fn();
    chart.addEventListener('war-export-end', end);
    expect(await chart.exportChart('json')).toBe(true);
    expect(click).toHaveBeenCalled();
    expect(end).toHaveBeenCalled();
    click.mockRestore();
  });
  it('round-trips the state', async () => {
    const chart = await mount({ selectionMode: 'multiple' });
    chart.select('Jan|Value');
    const state = chart.getState();
    chart.clearSelection();
    await chart.setState(state);
    expect(chart.getState().selected).toEqual(['Jan|Value']);
  });
});

describe('i18n', () => {
  it('falls back by language and picks plurals', () => {
    expect(translate('back', {}, 'es-CO')).toBe('Volver');
    expect(translate('drilled', { name: 'A', count: 1 }, 'en')).toBe(
      'Showing A, 1 item',
    );
    expect(translate('back', {}, 'pt-BR', { pt: { back: 'Voltar' } })).toBe(
      'Voltar',
    );
    expect(pseudo('Back')).toContain('[Báçk');
  });
  it('formats dates in a time zone', () => {
    const options = { day: 'numeric', timeZone: 'Asia/Tokyo' } as const;
    expect(dateLabel('2026-01-15T23:30:00Z', 'en-US', options)).toBe('16');
    expect(dateLabel('Jan', 'en-US', options)).toBe('Jan');
  });
  it('formats, sorts and mirrors the chart', async () => {
    const chart = await mount({
      numberOptions: { style: 'unit', unit: 'kilometer' },
      locale: 'en-US',
      showValues: true,
      localeSort: 'asc',
    });
    expect(texts(chart, '.category-tick')).toEqual(['Feb', 'Jan', 'Mar']);
    expect(texts(chart, '.value-tick')[0]).toContain('km');
    const x = () => Number(all(chart, '.bar')[0]!.getAttribute('x'));
    const left = x();
    chart.textDirection = 'rtl';
    await chart.updateComplete;
    expect(x()).toBeGreaterThan(left);
  });
});
