import { describe, expect, it } from 'vitest';
import {
  GridQueryRunner,
  gridComposeQuery,
} from './blazor-queryable-source.js';

const desc = {
  sort: [{ field: 'name', direction: 'asc' as const }],
  filters: [{ field: 'age', op: 'gt', value: 18 }],
  skip: 20,
  take: 10,
};
describe('queryable source', () => {
  it('single composed query', () =>
    expect(gridComposeQuery(desc, { supportedOps: ['gt'] })).toBe(
      'where age gt 18 orderby name asc skip 20 take 10',
    ));
  it('untranslatable filter raises', () =>
    expect(() =>
      gridComposeQuery(
        { ...desc, filters: [{ field: 'x', op: 'regex', value: 'a' }] },
        { supportedOps: ['gt'] },
      ),
    ).toThrow(/UNTRANSLATABLE/));
  it('query hook sees the parts', () => {
    let n = 0;
    gridComposeQuery(desc, { supportedOps: ['gt'] }, (p) => {
      n = p.length;
    });
    expect(n).toBe(3);
  });
  it('superseded requests are cancelled', async () => {
    const r = new GridQueryRunner();
    const slow = r.run(
      () => new Promise<string>((res) => setTimeout(() => res('old'), 20)),
    );
    const fast = r.run(() => Promise.resolve('new'));
    expect((await fast).result).toBe('new');
    expect((await slow).cancelled).toBe(true);
    expect(r.cancelled).toBe(1);
  });
});
