// @vitest-environment node
import { expect, it } from 'vitest';
import '../../ssr.js';
import './full.js';
import { renderToString, shadowMarkup } from '../../test-support/ssr-test.js';

it('renders its slot on the server without browser globals', async () => {
  expect(typeof document).toBe('undefined');
  const markup = await renderToString({
    tag: 'war-form',
    properties: { errorSummary: true, columns: 2, initialValues: { a: 'x' } },
  });
  expect(markup).toContain('shadowroot="open"');
  expect(shadowMarkup(markup)).toContain('<slot>');
});
