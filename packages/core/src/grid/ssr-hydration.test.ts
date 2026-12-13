import { describe, expect, it } from 'vitest';
import {
  gridHydrationMatches,
  gridReadHandoff,
  gridRenderServerHtml,
  gridSerializeHandoff,
} from './ssr-hydration.js';

const opts = { initialRows: [{ name: 'A<b>', n: 1 }], idPrefix: 'g1' };
describe('ssr hydration', () => {
  it('server html has roles, counts and escaped text', () => {
    const html = gridRenderServerHtml(opts, ['name', 'n']);
    expect(html).toContain('role="grid" aria-rowcount="2" aria-colcount="2"');
    expect(html).toContain('A&lt;b&gt;');
    expect(html).toContain('id="g1-0"');
  });
  it('client reuses handoff and matches server', () => {
    const client = gridReadHandoff(gridSerializeHandoff(opts));
    expect(
      gridHydrationMatches(
        gridRenderServerHtml(opts, ['name', 'n']),
        gridRenderServerHtml(client, ['name', 'n']),
      ),
    ).toBe(true);
  });
});
