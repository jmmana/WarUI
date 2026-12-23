// @vitest-environment happy-dom
import { expect, test, vi } from 'vitest';
import type { WarGeoMap } from './war-geo-map.js';

// Hydrate support must be in place before anything evaluates lit-element.
await import('@lit-labs/ssr-client/lit-element-hydrate-support.js');
const { mountServerShadow } =
  await import('../../test-support/hydration-test.js');
const { LitElement } = await import('lit');
const prototype = LitElement.prototype as unknown as Record<string, unknown>;
const hydratingRoot = prototype['createRenderRoot'];
const { renderToString } = await import('../../test-support/ssr-test.js');
// The server renderer replaces this hook; the client side needs it back.
prototype['createRenderRoot'] = hydratingRoot;
const { WarGeoMap: Element } = await import('./full.js');
const { data, regions } = await import('./__fixtures__/geo-map-test-kit.js');

test('hydrates the server map without drawing it twice', async () => {
  const markup = await renderToString({
    tag: 'war-geo-map',
    properties: { regions: regions('a', 'b'), data },
  });
  const error = vi.spyOn(console, 'error');
  customElements.define('war-geo-map-client', class extends Element {});
  const map = mountServerShadow(markup, 'war-geo-map-client') as WarGeoMap;
  Object.assign(map, { regions: regions('a', 'b'), data });
  await map.updateComplete;
  expect(map.shadowRoot!.querySelectorAll('.region')).toHaveLength(2);
  expect(map.shadowRoot!.querySelectorAll('svg')).toHaveLength(1);
  expect(error).not.toHaveBeenCalled();
});
