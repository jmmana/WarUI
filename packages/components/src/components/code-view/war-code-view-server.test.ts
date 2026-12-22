// @vitest-environment node
import { describe, expect, it } from 'vitest';
import '../../ssr.js';
import './full.js';
import { renderToString, shadowMarkup } from '../../test-support/ssr-test.js';

describe('war-code-view server rendering without browser globals', () => {
  it('renders every line, coloured with the full entry, whatever size and theme it asks for', async () => {
    expect(typeof window).toBe('undefined');
    const markup = await renderToString({
      tag: 'war-code-view',
      attributes: {
        code: 'select 1\nfrom t',
        language: 'sql',
        height: '10rem',
        'font-size': '1rem',
      },
    });
    const shadow = shadowMarkup(markup);
    expect(shadow).toContain('data-engine');
    expect(shadow).toContain('class="t-');
    expect(shadow.match(/data-line=/g)).toHaveLength(2);
  });
});
