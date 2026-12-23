// @vitest-environment node
import { expect, it } from 'vitest';
import '../../ssr.js';
import './full.js';
import { renderToString } from '../../test-support/ssr-test.js';

it('renders target and zone titles on a server', async () => {
  const markup = await renderToString({
    tag: 'war-radar-chart',
    properties: {
      indicators: [
        { name: 'Speed', target: 60 },
        { name: 'Power', target: 70 },
        { name: 'Range', target: 50 },
      ],
      data: [{ name: 'S', values: [40, 80, 60] }],
      zones: [{ from: 0, to: 30, color: 'var(--war-color-danger)', label: 'Weak' }],
    },
  });
  expect(markup).toContain('<title>Weak</title>');
  expect(markup).toMatch(/<title>[^<]*60[^<]*<\/title>/);
});
