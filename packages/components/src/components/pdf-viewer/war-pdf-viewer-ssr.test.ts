// @vitest-environment node
import { expect, it } from 'vitest';
import '../../ssr.js';
import './full.js';
import { renderToString, shadowMarkup } from '../../test-support/ssr-test.js';

it('renders the frame and toolbar in Node without browser globals', async () => {
  expect(typeof window).toBe('undefined');
  const markup = await renderToString({
    tag: 'war-pdf-viewer',
    attributes: { label: 'Report', page: '2' },
    properties: { src: 'a.pdf' },
  });
  const shadow = shadowMarkup(markup);
  expect(shadow).toContain('aria-label="Report"');
  expect(shadow).toContain('role="toolbar"');
});
