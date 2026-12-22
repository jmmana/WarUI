// @vitest-environment node
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';
import { expect, test, vi } from 'vitest';
import './full.js';
import { data, regions } from './__fixtures__/geo-map-test-kit.js';

test('renders the static map on the server, without calling a provider', async () => {
  const text = await collectResult(
    render(
      html`<war-geo-map
        .regions=${regions('a', 'b')}
        .data=${data}
      ></war-geo-map>`,
    ),
  );
  expect(text).toContain('class="region');
  expect(text).toContain('Zone A: 10');
  const provider = vi.fn();
  const waiting = await collectResult(
    render(html`<war-geo-map .regions=${provider}></war-geo-map>`),
  );
  expect(waiting).toContain('Loading the map');
  expect(provider).not.toHaveBeenCalled();
});
