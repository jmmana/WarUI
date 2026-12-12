import { expect, it } from 'vitest';
import { createDetailExpand } from './detail-expand.js';

it('keeps one detail open in single mode and focus on its row', () => {
  const d = createDetailExpand();
  d.toggle('a');
  d.toggle('b');
  expect(d.open()).toEqual(['b']);
  expect(d.focusedRow()).toBe('b');
  d.toggle('b');
  expect(d.open()).toEqual([]);
});
it('warns when several rows are expanded at once in single mode', () => {
  const warnings: string[] = [];
  const d = createDetailExpand({ onWarn: (m) => warnings.push(m) });
  expect(d.expand(['a', 'b', 'c'])).toEqual(['c']);
  expect(warnings).toHaveLength(1);
});
it('enables expand-all only in multiple mode', () => {
  const s = createDetailExpand();
  expect(s.expandAllVisible()).toBe(false);
  expect(s.toggleAll(['a', 'b'])).toEqual([]);
  const m = createDetailExpand({ detailExpandMode: 'multiple' });
  expect(m.expandAllVisible()).toBe(true);
  expect(m.toggleAll(['a', 'b'])).toEqual(['a', 'b']);
  expect(m.toggleAll(['a', 'b'])).toEqual([]);
});
