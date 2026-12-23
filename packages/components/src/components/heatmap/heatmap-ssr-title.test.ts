// @vitest-environment node
import { expect, it } from 'vitest';
import '../../ssr.js';
import './full.js';
import { renderToString } from '../../test-support/ssr-test.js';

it('renders axis and total titles on a server', async () => {
  const markup = await renderToString({
    tag: 'war-heatmap',
    properties: {
      data: [
        [1, 2],
        [3, 4],
      ],
      rows: ['North', 'South'],
      columns: ['x', 'y'],
      marginals: true,
    },
  });
  expect(markup).toContain('<title>North</title>');
  expect(markup).toContain('<title>North total 3</title>');
  expect(markup).toContain('<title>x total 4</title>');
});
