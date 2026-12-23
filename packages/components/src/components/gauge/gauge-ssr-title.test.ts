// @vitest-environment node
import { expect, it } from 'vitest';
import '../../ssr.js';
import './full.js';
import { renderToString } from '../../test-support/ssr-test.js';

it('renders marker and sub value titles on a server', async () => {
  const markup = await renderToString({
    tag: 'war-gauge',
    properties: {
      value: 50,
      subValue: 30,
      subValueType: 'marker',
      subValueLabel: 'Last week',
      markers: [{ value: 70, label: 'Goal' }],
    },
  });
  expect(markup).toContain('<title>Last week</title>');
  expect(markup).toContain('<title>Goal: 70</title>');
});
