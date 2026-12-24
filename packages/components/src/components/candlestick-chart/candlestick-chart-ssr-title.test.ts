// @vitest-environment node
import { expect, it } from 'vitest';
import '../../ssr.js';
import './full.js';
import { renderToString } from '../../test-support/ssr-test.js';

const data = [1, 2, 3, 4].map((day) => ({
  time: `2026-01-0${day}`,
  open: 10 + day,
  high: 12 + day,
  low: 9 + day,
  close: 11 + day,
}));

it('renders comparison and alert titles on a server', async () => {
  const markup = await renderToString({
    tag: 'war-candlestick-chart',
    properties: {
      data,
      compare: [{ name: 'Index <A>', data }],
      alerts: [{ id: 'a1', source: 'price', level: 12 }],
    },
  });
  expect(markup).toContain('<title>Index &lt;A&gt;</title>');
  expect(markup).toContain('<title>Alert a1</title>');
});
