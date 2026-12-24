// @vitest-environment node
import { expect, it } from 'vitest';
import '../../ssr.js';
import { renderToString } from '../../test-support/ssr-test.js';
import { renderDottedLinks } from './features/decorations.js';

// The whole chart cannot render in plain Node yet, so the link layer is rendered alone.
it('renders the title of a dotted link on a server', async () => {
  const card = (x: number) => ({ x, y: 0, width: 10, height: 10 });
  const links = renderDottedLinks(
    { links: [{ from: 'b', to: 'c', label: 'Mentors' }] } as never,
    new Map([
      ['b', card(0)],
      ['c', card(100)],
    ]) as never,
  );
  const markup = await renderToString(links[0] as never);
  expect(markup).toContain('<title>Mentors</title>');
});
