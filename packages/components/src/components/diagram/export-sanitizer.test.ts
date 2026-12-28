import { describe, expect, test } from 'vitest';
import { createSafeSvg } from './export-sanitizer.js';

const clean = (source: unknown) => createSafeSvg(source)?.innerHTML ?? '';

describe('export sanitizer', () => {
  test('keeps drawing elements and local references', () => {
    const out = clean(
      '<rect width="10" height="5" fill="url(#a)"/><image href="data:image/png;base64,AA=="/><text>Alfa</text>',
    );
    expect(out).toContain('url(#a)');
    expect(out).toContain('data:image/png');
    expect(out).toContain('Alfa');
  });

  test('drops code, handlers and outside links', () => {
    const out = clean(
      '<script>alert(1)</script><foreignObject/><rect onclick="alert(1)" fill="url(https://example.com/x)"/>' +
        '<image href="https://example.com/x.png"/><a href="#x"><rect id="in-link"/></a><style>@import "x";</style>' +
        '<set attributeName="href" to="https://example.com"/><use href="data:image/svg+xml,x"/>' +
        '<rect style="fill:u\\72l(https://example.com/y)"/>',
    );
    expect(out).not.toMatch(
      /script|foreignObject|onclick|example\.com|<a |in-link|@import|<set|data:image/i,
    );
  });

  test('gives nothing for broken or empty markup', () => {
    for (const source of ['<rect>', '', null, undefined, 3])
      expect(createSafeSvg(source)).toBeUndefined();
  });
});
