import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { minifyCssChunks } from './minify-css.mjs';
import { findCssTemplates, minifySourceStyles } from './minify-source.mjs';

const minify = (css: string): string => minifyCssChunks([css])[0]!;

describe('minifyCssChunks', () => {
  it.each([
    [
      'rules and comments',
      '\n  :host {\n    display: block; /* a */\n  }\n',
      ':host{display:block;}',
    ],
    [
      'calc spaces',
      'a{width: calc( 100%  -  (2px + 1px) );}',
      'a{width:calc(100% - (2px + 1px));}',
    ],
    [
      'descendant and pseudo selectors',
      '.a   :focus-visible , :host(.b) .c {}',
      '.a :focus-visible,:host(.b) .c{}',
    ],
    [
      ':is and :not',
      ':is(.a, .b) :not( .c ) > .d {}',
      ':is(.a,.b) :not(.c) > .d{}',
    ],
    [':not before a descendant', ':not(.a)  .b {}', ':not(.a) .b{}'],
    [':is before a child', ':is(a, b) > c {}', ':is(a,b) > c{}'],
    ['two media conditions', '@media (a)  and  (b) {}', '@media (a) and (b){}'],
    [
      'media and',
      '@media screen and (min-width: 10px)  and (hover: none) {}',
      '@media screen and (min-width:10px) and (hover:none){}',
    ],
    [
      'strings',
      'a::after{content: "  /* no */  ;  ";}',
      'a::after{content:"  /* no */  ;  ";}',
    ],
    [
      'unquoted url',
      'a{background: url(data:x,a  b;c) no-repeat;}',
      'a{background:url(data:x,a  b;c) no-repeat;}',
    ],
    [
      'quoted url',
      'a{background: url( "a b.png" );}',
      'a{background:url("a b.png");}',
    ],
    [
      'custom property values',
      ':host{--a:  1px  ,  2px ;--b: { x : y } ;}',
      ':host{--a:1px  ,  2px;--b:{ x : y };}',
    ],
    ['empty custom property', ':host{--a: ;}', ':host{--a: ;}'],
    ['escaped space', '.a\\\\ .b {}', '.a\\\\ .b{}'],
    ['hex escape terminator', '.\\\\31  {}', '.\\\\31 {}'],
    ['comment between tokens', 'a{margin:1px/**/2px}', 'a{margin:1px/**/2px}'],
    ['loose fragment keeps its edges', '  .child ', ' .child '],
  ])('keeps the meaning of %s', (_name, css, expected) => {
    expect(minify(css)).toBe(expected);
    expect(minify(expected)).toBe(expected);
  });

  it('keeps the spaces that matter next to an expression', () => {
    expect(
      minifyCssChunks(['a {\n  margin: ', '  ', ' auto;\n  ', '\n}']),
    ).toEqual(['a{margin:', ' ', ' auto;', '}']);
    expect(minifyCssChunks(['\n  .x ', ' {}\n'])).toEqual(['.x ', '{}']);
  });

  it('fails on css it cannot read', () => {
    expect(() => minify('a{content:"x}')).toThrow('unterminated string');
    expect(() => minify('a{} /* x')).toThrow('unterminated comment');
  });
});

describe('minifySourceStyles', () => {
  it('rewrites only Lit css literals, nested ones included', () => {
    const code = [
      "import { css, html } from 'lit';",
      'export const a = css`\n  b { c: d; }\n  ${on ? css`\n  e { }\n` : css``}\n`;',
      'export const f = html`\n  <p> </p>\n`;',
    ].join('\n');
    const out = minifySourceStyles(code);
    expect(out).toContain('css` b{c:d;}${on ? css`e{}` : css``} `');
    expect(out).toContain('html`\n  <p> </p>\n`');
    expect(minifySourceStyles(out)).toBe(out);
  });

  it('reads the spaced tag that tsc writes', () => {
    const code =
      "import { css } from 'lit';\nexport const a = css `\n  b { }\n`;";
    expect(minifySourceStyles(code)).toContain('css `b{}`');
  });

  it('leaves a css tag that is not from Lit alone', () => {
    const code = 'const css = String.raw; css`  a  `;';
    expect(minifySourceStyles(code)).toBe(code);
  });

  it('fails on a module it cannot parse', () => {
    expect(() =>
      minifySourceStyles("import {css} from 'lit'; css`a` ("),
    ).toThrow();
  });
});

/** Drops comments and whitespace, to prove nothing else was touched. */
const strip = (css: string): string =>
  css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, '');

describe('every component style', () => {
  const root = fileURLToPath(
    new URL('../../packages/components/src/', import.meta.url),
  );
  const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter(
    (name) => name.endsWith('.ts') && !name.endsWith('.test.ts'),
  );

  it('loses only comments and whitespace, and settles in one pass', () => {
    let literals = 0;
    for (const name of files) {
      const code = readFileSync(join(root, name), 'utf8');
      const out = minifySourceStyles(code, name);
      const before = findCssTemplates(code, name);
      const after = findCssTemplates(out, name);
      expect(after.length, name).toBe(before.length);
      before.forEach((ranges, at) => {
        const read = (text: string, list: number[][]) =>
          list.map(([from, to]) => strip(text.slice(from, to)));
        expect(read(out, after[at]!), name).toEqual(read(code, ranges));
      });
      expect(minifySourceStyles(out, name), name).toBe(out);
      literals += before.length;
    }
    expect(literals).toBeGreaterThan(500);
  });
});
