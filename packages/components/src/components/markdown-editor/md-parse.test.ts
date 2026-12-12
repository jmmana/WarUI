import { expect, test } from 'vitest';
import { mdPresets } from './md-parse.js';
import { mdRender } from './md-render.js';

const r = (s: string, p: 'commonmark' | 'gfm' | 'extended' = 'gfm', o = {}) =>
  mdRender(s, mdPresets[p], o).html;

test('parser renders core commonmark constructs', () => {
  expect(r('# Hi *there* **you**')).toBe(
    '<h1 id="hi-there-you">Hi <em>there</em> <strong>you</strong></h1>',
  );
  expect(r('a  \nb')).toBe('<p>a<br>b</p>');
  expect(r('- a\n- b\n\n  c')).toContain('<li><p>a</p>');
  expect(r('1. a\n2. b')).toBe('<ol>\n<li>a</li>\n<li>b</li>\n</ol>');
  expect(r('3. a')).toContain('start="3"');
  expect(r('> q\n> r')).toBe('<blockquote>\n<p>q\nr</p>\n</blockquote>');
  expect(r('```js\nx<1\n```')).toBe(
    '<pre><code class="language-js">x&lt;1</code></pre>',
  );
  expect(r('    code')).toBe('<pre><code>code</code></pre>');
  expect(r('***bold-italic***')).toBe(
    '<p><em><strong>bold-italic</strong></em></p>',
  );
  expect(r('**a *b* c**')).toBe('<p><strong>a <em>b</em> c</strong></p>');
  expect(r('snake_case_word')).toBe('<p>snake_case_word</p>');
  expect(r('2 * 3 * 4')).toBe('<p>2 * 3 * 4</p>');
  expect(r('`` a`b ``')).toBe('<p><code>a`b</code></p>');
  expect(r('[x](http://a.b "t")')).toBe(
    '<p><a href="http://a.b" title="t">x</a></p>',
  );
  expect(r('![alt](http://a.b/i.png)')).toBe(
    '<p><img src="http://a.b/i.png" alt="alt"></p>',
  );
  expect(r('[x][r]\n\n[r]: http://z')).toContain('href="http://z"');
  expect(r('Title\n===')).toContain('<h1');
  expect(r('a\n---')).toContain('<h2');
  expect(r('---')).toBe('<hr>');
});

test('gfm extensions and dialect toggles', () => {
  expect(r('~~x~~')).toBe('<p><del>x</del></p>');
  expect(r('~~x~~', 'commonmark')).toBe('<p>~~x~~</p>');
  expect(r('- [x] a\n- [ ] b')).toContain('type="checkbox" disabled checked');
  expect(r('|a|b|\n|:-|-:|\n|1|2|')).toContain(
    '<th scope="col" class="align-left">a</th>',
  );
  expect(r('see https://x.io/a.')).toContain(
    '<a href="https://x.io/a">https://x.io/a</a>.',
  );
  expect(r('see https://x.io/a.', 'commonmark')).not.toContain('<a');
  expect(r('t[^1]\n\n[^1]: note', 'extended')).toContain('footnotes');
  expect(r('::: warning Careful\nx\n:::', 'extended')).toContain(
    'container-warning',
  );
  expect(r('Term\n: Def', 'extended')).toContain('<dt>Term</dt><dd>Def</dd>');
});

test('html is escaped by default and unsafe urls are blocked', () => {
  expect(r('<script>alert(1)</script>')).not.toContain('<script');
  expect(r('x <img src=x onerror=alert(1)> y')).not.toContain('<img');
  expect(r('[a](javascript:alert(1))')).not.toContain('href');
  expect(r('[a](java\tscript:alert(1))')).not.toContain('href');
  expect(r(`[a](${'&'}#x6A;avascript:alert(1))`)).not.toContain('href');
  const out = r('<b onclick="x()">hi</b><script>x</script>', 'gfm', {
    html: 'allowlist',
  });
  expect(out).toContain('<b>hi</b>');
  expect(out).not.toContain('onclick');
  expect(out).not.toContain('script');
});
