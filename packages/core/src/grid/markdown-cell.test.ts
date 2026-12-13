import { describe, expect, it } from 'vitest';
import { renderGridMarkdown } from './markdown-cell.js';

describe('markdown cell', () => {
  it('renders inline formatting', () => {
    expect(renderGridMarkdown('**a** *b* `c`')).toBe(
      '<strong>a</strong> <em>b</em> <code>c</code>',
    );
  });
  it('escapes html and blocks unsafe schemes', () => {
    expect(renderGridMarkdown('<script>x</script>')).toBe(
      '&lt;script&gt;x&lt;/script&gt;',
    );
    expect(renderGridMarkdown('[x](javascript:alert(1))')).toBe('x');
    expect(renderGridMarkdown('[x](https://a.test)')).toContain(
      'href="https://a.test"',
    );
  });
});
