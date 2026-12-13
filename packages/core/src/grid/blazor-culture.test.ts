import { describe, expect, it } from 'vitest';
import { GridBlazorCulture, gridCultureToBcp47 } from './blazor-culture.js';

describe('blazor culture', () => {
  it('maps .NET names to BCP 47', () => {
    expect(gridCultureToBcp47('es_MX')).toBe('es-MX');
    expect(gridCultureToBcp47('zh-CHS')).toBe('zh-Hans');
    expect(gridCultureToBcp47('')).toBe('und');
  });
  it('formats with Culture and translates with UICulture independently', () => {
    const c = new GridBlazorCulture({
      culture: 'de-DE',
      uiCulture: 'en-US',
      packStrings: { ok: 'OK' },
      localizer: (k) => (k === 'ok' ? 'Okay' : undefined),
    });
    expect(c.formatNumber(1234.5)).toBe('1.234,5');
    expect(c.uiTag).toBe('en-US');
    expect(c.text('ok')).toBe('Okay');
    expect(c.text('missing')).toBe('missing');
  });
  it('switches at runtime without remounting and warns on invariant', () => {
    const seen: string[] = [];
    const c = new GridBlazorCulture({
      culture: 'en-US',
      uiCulture: 'en-US',
      onCultureChanged: (a) => seen.push(a),
    });
    c.setCulture('');
    expect(c.mounts).toBe(1);
    expect(seen).toEqual(['']);
    expect(c.warnings).toHaveLength(1);
  });
});
