// @vitest-environment node
import { expect, it } from 'vitest';
import '../../ssr.js';
import './war-resizable-box.js';
import { renderToString, shadowMarkup } from '../../test-support/ssr-test.js';

it('RESI-A08-F06 renders Declarative Shadow DOM in Node without browser globals', async () => {
  expect(typeof window).toBe('undefined');
  const markup = await renderToString({ tag: 'war-resizable-box', properties: { width: 300, height: 200, label: 'Notes' } });
  expect(markup).toContain('shadowroot="open"');
  expect(shadowMarkup(markup)).toContain('handle');
});
