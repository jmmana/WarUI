import { expect, it } from 'vitest';
import {
  connectorContexts,
  connectorSegments,
  renderConnectors,
  treeIcon,
} from './tree-connectors.js';

// a / b / c, d / e : depths of a flat depth-first list
const depths = [0, 1, 2, 2, 1, 0];
it('marks the last child of each parent and continued trunks', () => {
  const ctx = connectorContexts(depths);
  expect(ctx.map((c) => c.isLast)).toEqual([
    false,
    false,
    false,
    true,
    true,
    true,
  ]);
  expect(connectorSegments(ctx[2]!).map((s) => s.kind)).toEqual([
    'trunk',
    'branch',
  ]);
  expect(connectorSegments(ctx[3]!).map((s) => s.kind)).toEqual([
    'trunk',
    'corner',
  ]);
  expect(connectorSegments(ctx[4]!).map((s) => s.kind)).toEqual(['corner']);
});
it('gives custom connectors the level, isLast and ancestors', () => {
  const ctx = connectorContexts(depths)[3]!;
  const r = renderConnectors(ctx, {
    treeConnectors: (c) =>
      `${c.level}:${c.isLast}:${c.ancestorContinues.length}`,
    treeIndent: 10,
  });
  expect(r).toEqual({ text: '2:true:1', indent: 20, className: 'custom' });
});
it('mirrors for RTL, supports styles and custom icons', () => {
  const ctx = connectorContexts(depths)[4]!;
  expect(renderConnectors(ctx, { treeConnectors: 'solid' }).text).toBe('|_');
  expect(
    renderConnectors(ctx, { treeConnectors: 'solid', rtl: true }).text,
  ).toBe('-|');
  expect(renderConnectors(ctx, { treeConnectors: 'rounded' }).text).toBe('(-');
  expect(treeIcon('leaf', { leaf: '*' })).toBe('*');
  expect(treeIcon('expanded')).toBe('-');
});
