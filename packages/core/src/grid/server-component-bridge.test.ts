import { describe, expect, it } from 'vitest';
import {
  GridServerController,
  gridServerRenderRows,
} from './server-component-bridge.js';

const base = { rows: [{ id: 'a', name: 'Ada' }], query: { page: 0 } };
describe('server component bridge', () => {
  it('server output contains the rows', () => {
    expect(gridServerRenderRows(base)).toContain('<td>Ada</td>');
  });
  it('sorting and grouping send descriptors', async () => {
    const c = new GridServerController(base, (q) =>
      Promise.resolve({ rows: base.rows, query: q }),
    );
    await c.query({ sort: [{ field: 'name', dir: 'asc' }] });
    await c.query({ groupBy: ['dept'] });
    expect(c.sent[0]?.sort?.[0]?.field).toBe('name');
    expect(c.sent[1]?.groupBy).toEqual(['dept']);
    expect(c.sent[1]?.sort).toBeDefined();
  });
  it('a late response cannot replace a newer one', async () => {
    const resolvers: ((m: typeof base) => void)[] = [];
    const c = new GridServerController(
      base,
      () => new Promise((r) => resolvers.push(r)),
    );
    const p1 = c.query({ filter: { n: 'a' } });
    const p2 = c.query({ filter: { n: 'ad' } });
    resolvers[1]?.({ rows: [{ id: 'new', name: 'New' }], query: { page: 0 } });
    await p2;
    resolvers[0]?.({ rows: [{ id: 'old', name: 'Old' }], query: { page: 0 } });
    await p1;
    expect(c.model.rows[0]?.id).toBe('new');
  });
  it('reports query errors', async () => {
    const errs: unknown[] = [];
    const c = new GridServerController(
      base,
      () => Promise.reject(new Error('boom')),
      (e) => errs.push(e),
    );
    await c.query({ page: 1 });
    expect(errs).toHaveLength(1);
  });
});
