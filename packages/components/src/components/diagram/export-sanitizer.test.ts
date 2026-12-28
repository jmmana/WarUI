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

  test('drops CSS functions that take an address without url()', () => {
    const address = 'https://example.com/x.png';
    for (const value of [
      `mask-image:image-set('${address}' 1x)`,
      `mask-image:-webkit-image-set('${address}' 1x)`,
      `mask-image:IMAGE-SET('${address}' 1x)`,
      `mask-image:image('${address}')`,
      `mask-image:src('${address}')`,
      `fill:src('${address}')`,
      `mask-image:filter('${address}', blur(1px))`,
      `mask-image:-webkit-cross-fade('${address}', '${address}', 50%)`,
    ]) {
      const out = clean(`<rect style="${value}"/><rect cursor="${value}"/>`);
      expect(out, value).not.toContain('example.com');
    }
  });

  test('keeps normal styles, and addresses written as plain text', () => {
    const out = clean(
      '<title>https://example.com/a</title>' +
        '<text style="fill:var(--x, currentColor);filter:drop-shadow(1px 1px 2px currentColor)" transform="rotate(5)">' +
        'https://example.com/b src(x)</text>',
    );
    expect(out).toContain('example.com/a');
    expect(out).toContain('example.com/b src(x)');
    expect(out).toContain('drop-shadow');
    expect(out).toContain('rotate(5)');
  });

  test('gives nothing for broken or empty markup', () => {
    for (const source of ['<rect>', '', null, undefined, 3])
      expect(createSafeSvg(source)).toBeUndefined();
  });
});
