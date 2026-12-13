import { describe, expect, it } from 'vitest';
import {
  gridBuildMdx,
  gridOlapFieldList,
  gridOlapRun,
} from './pivot-olap-source.js';

const make = (query: () => Promise<readonly (readonly number[])[]>) => ({
  config: { catalog: 'c', cube: 'Sales' },
  metadata: () =>
    Promise.resolve({
      dimensions: ['Region'],
      hierarchies: ['Time.Calendar'],
      measures: ['Amount'],
    }),
  query,
});
describe('olap source', () => {
  it('field list shows dimensions, hierarchies, measures', async () =>
    expect(
      (await gridOlapFieldList(make(() => Promise.resolve([])))).map(
        (f) => f.kind,
      ),
    ).toEqual(['dimension', 'hierarchy', 'measure']));
  it('builds a query per layout', () =>
    expect(
      gridBuildMdx({ catalog: 'c', cube: 'Sales' }, ['Region'], ['Amount']),
    ).toContain('FROM [Sales]'));
  it('results, errors and timeouts', async () => {
    expect(
      (
        await gridOlapRun(
          make(() => Promise.resolve([[1]])),
          ['Region'],
          ['Amount'],
        )
      ).data,
    ).toEqual([[1]]);
    expect(
      (
        await gridOlapRun(
          make(() => Promise.reject(new Error('down'))),
          ['Region'],
          ['Amount'],
        )
      ).error,
    ).toBe('down');
    expect(
      (
        await gridOlapRun(
          make(() => new Promise(() => undefined)),
          ['Region'],
          ['Amount'],
          10,
        )
      ).error,
    ).toContain('timed out');
  });
});
