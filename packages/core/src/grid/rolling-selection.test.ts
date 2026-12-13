import { expect, it } from 'vitest';
import { createRollingSelection } from './rolling-selection.js';

it('evicts the oldest eligible row in rolling mode', () => {
  const s = createRollingSelection({
    maxSelectedRows: 3,
    selectionOverflow: 'rolling',
  });
  ['a', 'b', 'c'].forEach((k) => s.select(k));
  expect(s.select('d')).toEqual({ ok: true, evicted: 'a' });
  expect(s.keys()).toEqual(['b', 'c', 'd']);
  s.deselect('b');
  s.select('b');
  expect(s.keys()).toEqual(['c', 'd', 'b']);
});
it('rejects with a limit result and keeps the selection', () => {
  const hits: string[] = [];
  const s = createRollingSelection({
    maxSelectedRows: 2,
    onSelectionLimit: (i) => hits.push(i.key),
  });
  s.selectAll(['a', 'b', 'c']);
  expect(s.keys()).toEqual(['a', 'b']);
  expect(hits).toEqual(['c']);
  expect(createRollingSelection({ maxSelectedRows: 0 }).select('x').limit).toBe(
    true,
  );
});
it('never evicts locked rows', () => {
  const s = createRollingSelection({
    maxSelectedRows: 2,
    selectionOverflow: 'rolling',
    isLocked: (k) => k === 'a',
  });
  s.select('a');
  s.select('b');
  s.select('c');
  expect(s.keys()).toEqual(['a', 'c']);
  expect(s.deselect('a')).toBe(false);
});
