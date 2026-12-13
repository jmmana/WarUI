import { describe, expect, it } from 'vitest';
import { hashString, renderToHTML, renderToSVG } from './bar-chart-ssr.js';

const base = {
  data: [
    { m: 'Jan', a: 1200, b: 3 },
    { m: 'Feb', a: 800, b: 5 },
  ],
  categoryKey: 'm',
  series: [{ key: 'a' }, { key: 'b' }],
};
describe('ssr', () => {
  it('is deterministic and prefixes every id', () => {
    const one = renderToSVG({ ...base, idPrefix: 'x' }).svg;
    expect(hashString(one)).toBe(
      hashString(renderToSVG({ ...base, idPrefix: 'x' }).svg),
    );
    expect(
      [...one.matchAll(/ id="([^"]+)"/g)].every((m) => m[1]!.startsWith('x')),
    ).toBe(true);
    expect(renderToSVG(base).svg).toBe(renderToSVG(base).svg);
  });
  it('warns on browser-only options instead of throwing', () => {
    expect(renderToSVG({ ...base, tooltip: {} }).warnings).toHaveLength(1);
  });
  it('is accessible with a locale table', () => {
    const html = renderToHTML({
      ...base,
      locale: 'de',
      a11y: { title: 'T' },
    }).svg;
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-labelledby');
    expect(html).toContain('<caption>T</caption>');
    expect(html).toContain('1.200');
    expect(
      renderToHTML({ ...base, a11y: { dataTable: 'off' } }).svg,
    ).not.toContain('<table');
  });
});
