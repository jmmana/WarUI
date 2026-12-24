// @vitest-environment node
import { expect, it } from 'vitest';
import '../../ssr.js';
import './full.js';
import { renderToString } from '../../test-support/ssr-test.js';

it('renders the title of an axis break on a server', async () => {
  const markup = await renderToString({
    tag: 'war-scatter-chart',
    properties: {
      data: [
        { x: 1, y: 2 },
        { x: 9, y: 8 },
      ],
      axisBreaks: [{ axis: 'x', from: 3, to: 7 }],
    },
  });
  expect(markup).toMatch(/<title>[^<]*3[^<]*7[^<]*<\/title>/);
});
