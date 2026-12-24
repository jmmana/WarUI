// @vitest-environment node
/** The server render runs in plain Node, which has no ancestors to look up. */
import { describe, expect, it } from 'vitest';
import '../../ssr.js';
import './full.js';
import { renderToString } from '../../test-support/ssr-test.js';

describe('war-button server render with responsive="container"', () => {
  it('writes the container rules without reading the DOM', async () => {
    const markup = await renderToString({
      tag: 'war-button',
      attributes: { responsive: 'container', 'container-name': 'panel' },
      properties: { size: { base: 'sm', md: 'lg' } },
    });
    expect(markup).toContain('<button');
    expect(markup).toContain('@container panel (min-width:');
  });
});
