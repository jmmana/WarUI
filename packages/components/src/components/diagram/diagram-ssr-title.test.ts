// @vitest-environment node
import { expect, it } from 'vitest';
import '../../ssr.js';
import './war-diagram.js';
import { renderToString } from '../../test-support/ssr-test.js';

it('renders the accessible name of the canvas on a server', async () => {
  const markup = await renderToString({
    tag: 'war-diagram',
    properties: { label: 'Order <flow>' },
  });
  expect(markup).toContain('<title>Order &lt;flow&gt;</title>');
});
