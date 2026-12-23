// @vitest-environment node
import { expect, it } from 'vitest';
import '../../ssr.js';
import './full.js';
import { renderToString } from '../../test-support/ssr-test.js';

it('renders segment and fitted label titles on a server', async () => {
  const markup = await renderToString({
    tag: 'war-funnel-chart',
    properties: {
      data: [
        { label: 'Visit', value: 10, parts: { web: 6, app: 4 } },
        { label: 'A stage with a very long name that cannot fit', value: 1 },
      ],
      segmentsField: 'parts',
      labelOverflow: 'truncate tooltip',
    },
  });
  expect(markup).toContain('<title>web: 6</title>');
  expect(markup).toMatch(/<title>A stage with a very long name[^<]*<\/title>/);
});
