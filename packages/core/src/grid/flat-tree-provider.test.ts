import { expect, it } from 'vitest';
import {
  createFlatTreeModel,
  type FlatTreePage,
  type TreeDataProvider,
} from './flat-tree-provider.js';

const make = (warn: string[] = []) => {
  let calls = 0;
  const provider: TreeDataProvider<{ id: string }> = ({
    start,
    count,
    expandedKeys,
  }) => {
    calls++;
    const all = [{ data: { id: 'a' }, depth: 0, hasChildren: true }];
    if (expandedKeys.includes('a'))
      all.push({ data: { id: 'b' }, depth: 1, hasChildren: false });
    all.push({ data: { id: 'c' }, depth: 0, hasChildren: false });
    return Promise.resolve<FlatTreePage<{ id: string }>>({
      items: all.slice(start, start + count),
      total: all.length,
    });
  };
  const model = createFlatTreeModel(provider, {
    keyOf: (d) => d.id,
    rowHeight: 20,
    onWarning: (m) => warn.push(m),
  });
  return { model, calls: () => calls };
};
it('reports depth and uses the provider total for the scroll height', async () => {
  const { model } = make();
  await model.load(0, 10);
  expect(model.at(0)?.depth).toBe(0);
  expect(model.scrollHeight()).toBe(40);
});
it('keeps expansion across refresh and reloads the same ranges', async () => {
  const { model } = make();
  await model.load(0, 10);
  model.toggle('a');
  await model.load(0, 10);
  expect(model.total()).toBe(3);
  await model.refresh();
  expect(model.expanded()).toEqual(['a']);
  expect(model.at(1)?.depth).toBe(1);
});
it('warns about inconsistent depth sequences', async () => {
  const warn: string[] = [];
  const model = createFlatTreeModel(
    () =>
      Promise.resolve({
        items: [
          { data: 1, depth: 0, hasChildren: true },
          { data: 2, depth: 3, hasChildren: false },
        ],
        total: 2,
      }),
    { keyOf: String, rowHeight: 10, onWarning: (m) => warn.push(m) },
  );
  await model.load(0, 2);
  expect(warn).toEqual(['Depth jumps from 0 to 3.']);
});
