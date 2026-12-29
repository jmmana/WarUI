import { describe, expect, it } from 'vitest';
import { formatBuilderHash, formatBuilderTheme, parseBuilderHash, parseBuilderTheme } from './calendar-theme-export.js';

describe('CALE-A19-F26 theme builder export', () => {
  it('restores the whole theme from the URL and writes CSS', () => {
    const theme = { base: 'dark' as const, tokens: { accent: '#8250df', 'font-family': 'Señal, serif' } };
    expect(parseBuilderHash(formatBuilderHash(theme))).toEqual(theme);
    expect(formatBuilderTheme(theme, 'css')).toContain('--war-cal-accent: #8250df;');
    expect(parseBuilderTheme(formatBuilderTheme(theme, 'json'))).toEqual(theme);
  });

  it('ignores unknown tokens and unsafe values', () => {
    const text = '{"tokens":{"gone":"1","accent":"red;} body{display:none"}}';
    expect(parseBuilderTheme(text)).toEqual({ base: 'light', tokens: {} });
    expect(parseBuilderHash('#theme=%%%')).toEqual({ base: 'light', tokens: {} });
  });
});
