// @vitest-environment node
import { expect, it } from 'vitest';
import '../../ssr.js';
import './full.js';
import { renderToString } from '../../test-support/ssr-test.js';

it('renders the titles of the links on a server', async () => {
  const markup = await renderToString({
    tag: 'war-sankey-diagram',
    properties: { data: [{ source: 'Coal', target: 'Power', value: 6 }] },
  });
  expect(markup).toMatch(/<title>[^<]*Coal[^<]*Power[^<]*<\/title>/);
});
