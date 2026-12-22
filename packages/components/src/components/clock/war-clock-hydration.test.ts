// @vitest-environment happy-dom
import { expect, it, vi } from 'vitest';

// Hydrate support must be in place before anything evaluates lit-element.
await import('@lit-labs/ssr-client/lit-element-hydrate-support.js');
const { mountServerShadow } = await import('../../test-support/hydration-test.js');
const { LitElement } = await import('lit');
const prototype = LitElement.prototype as unknown as Record<string, unknown>;
const hydratingRoot = prototype['createRenderRoot'];
const { renderToString } = await import('../../test-support/ssr-test.js');
// The server renderer replaces this hook; the client side of the test needs it back.
prototype['createRenderRoot'] = hydratingRoot;
await import('./war-clock.js');

it('sends a placeholder from the server and fills it after hydration', async () => {
  const markup = await renderToString({
    tag: 'war-clock',
    attributes: { 'time-zone': 'Asia/Tokyo' },
  });
  expect(markup).toContain('--:--');
  const element = mountServerShadow(markup, 'war-clock');
  await vi.waitFor(() =>
    expect(element.shadowRoot!.querySelector('time[datetime]')).not.toBeNull(),
  );
  expect(element.shadowRoot!.querySelectorAll('time')).toHaveLength(1);
});
