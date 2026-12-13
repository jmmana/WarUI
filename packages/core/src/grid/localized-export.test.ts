import { describe, expect, it } from 'vitest';
import {
  copyCellText,
  exportLocalizedCsv,
  localeDecimalMark,
} from './localized-export.js';

const cols = [
  { id: 'n', header: 'Name' },
  { id: 'p', header: 'Price' },
];
const rows = [{ n: 'A;B', p: 1234.5 }];

describe('localized export', () => {
  it('detects the decimal mark', () => {
    expect(localeDecimalMark('en-US')).toBe('.');
    expect(localeDecimalMark('de-DE')).toBe(',');
  });
  it('uses semicolon and decimal comma for German', () => {
    const csv = exportLocalizedCsv(cols, rows, { locale: 'de-DE', bom: true });
    expect(csv.startsWith('﻿')).toBe(true);
    expect(csv).toContain('"A;B";1234,5');
  });
  it('uses comma for English and localized headers', () => {
    const csv = exportLocalizedCsv(cols, rows, {
      locale: 'en-US',
      headers: { n: 'Nombre' },
    });
    expect(csv.split('\r\n')[0]).toBe('Nombre,Price');
    expect(csv).toContain('A;B,1234.5');
  });
  it('copies raw or formatted text', () => {
    expect(copyCellText(1234.5, 'raw', 'de-DE')).toBe('1234.5');
    expect(copyCellText(1234.5, 'formatted', 'de-DE')).toBe('1.234,5');
  });
});
