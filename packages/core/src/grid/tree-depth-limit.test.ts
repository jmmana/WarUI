import { expect, it } from 'vitest';
import { createTreeDepthLimit } from './tree-depth-limit.js';

const nodes = [
  { id: 'a', parentId: null, value: 1 },
  { id: 'b', parentId: 'a', value: 2 },
  { id: 'c', parentId: 'b', value: 4 },
  { id: 'd', parentId: 'c', value: 8 },
];
const all = new Set(['a', 'b', 'c', 'd']);
it('hides rows deeper than the limit, counts hidden descendants and keeps aggregates', () => {
  const t = createTreeDepthLimit(nodes, { maxVisibleDepth: 1 });
  expect(t.visible(all)).toEqual(['a', 'b']);
  expect(t.hiddenCount('b')).toBe(2);
  expect(t.aggregate('a')).toBe(15);
});
it('changes the limit at runtime without touching expansion', () => {
  const seen: unknown[] = [];
  const t = createTreeDepthLimit(nodes, {
    maxVisibleDepth: 1,
    onChange: (l) => seen.push(l),
  });
  const expanded = new Set(['a']);
  t.setLimit(null);
  expect(t.visible(expanded)).toEqual(['a', 'b']);
  expect(t.visible(all)).toEqual(['a', 'b', 'c', 'd']);
  expect(seen).toEqual([null]);
});
it('can reveal search matches below the limit', () => {
  const t = createTreeDepthLimit(nodes, {
    maxVisibleDepth: 0,
    revealMatches: true,
  });
  expect(t.visible(new Set(['a', 'b']), new Set(['b']))).toEqual(['a', 'b']);
});
