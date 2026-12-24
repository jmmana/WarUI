// @vitest-environment node
/** The server render runs in plain Node, which has no `ShadowRoot` or `Document`. */
import { expect, it } from 'vitest';
import '../../ssr.js';
import './war-text-area.js';
import { renderToString } from '../../test-support/ssr-test.js';

it('renders in plain Node with no DOM stubs', async () => {
  expect(typeof ShadowRoot).toBe('undefined');
  const markup = await renderToString({ tag: 'war-text-area', attributes: { theme: 'dark', label: 'Notes' }, properties: {} });
  expect(markup).toContain('<textarea');
});
