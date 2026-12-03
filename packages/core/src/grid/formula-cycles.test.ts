import { expect, it, vi } from 'vitest';
import {
  createCycleEngine,
  findCyclesInGraph,
  formatCyclePath,
  type CycleDetected,
} from './formula-cycles.js';

it('marks the whole cycle and reports the ordered path', () => {
  const e = createCycleEngine();
  const seen: CycleDetected[] = [];
  e.on('cycleDetected', (c) => seen.push(c));
  e.setCells({ A1: 5, B1: '=A1*2', C1: '=B1+1', D1: '=C1+1' });
  expect(seen).toEqual([]);
  e.setCell('A1', '=C1');
  expect(seen).toHaveLength(1);
  expect(seen[0]?.path).toEqual(['A1', 'C1', 'B1', 'A1']);
  expect(formatCyclePath(seen[0]?.path ?? [])).toBe(
    'A1 \u2192 C1 \u2192 B1 \u2192 A1',
  );
  for (const a of ['A1', 'B1', 'C1', 'D1']) {
    expect(e.getDisplay(a)).toBe('#CYCLE!');
    expect(e.getCellClass(a)).toBe('war-cell-error-cycle');
    expect(e.getCellAria(a).invalid).toBe(true);
  }
  expect(e.getCellAria('A1').description).toContain('A1');
  expect(e.getCellAria('D1').description).toContain('Depends');
  e.setCell('A1', 5);
  expect(e.findCycles()).toEqual([]);
  expect(e.getDisplay('C1')).toBe('11');
  expect(e.getCellClass('C1')).toBe('');
  e.setCell('A1', '=C1');
  expect(seen).toHaveLength(2);
});

it('detects self references and range induced cycles', () => {
  const e = createCycleEngine({ formulas: { cycleErrorValue: 'CYCLE' } });
  e.setCell('A1', '=A1');
  expect(e.findCycles()).toEqual([['A1', 'A1']]);
  expect(e.getDisplay('A1')).toBe('CYCLE');
  e.setCell('A5', '=SUM(A1:A10)');
  expect(e.findCycles()).toEqual([
    ['A1', 'A1'],
    ['A5', 'A5'],
  ]);
});

it('reports several independent cycles', () => {
  const e = createCycleEngine();
  const listener = vi.fn();
  e.on('cycleDetected', listener);
  e.setCells({ A1: '=A2', A2: '=A1', C1: '=C2', C2: '=C1' });
  expect(e.findCycles()).toHaveLength(2);
  expect(listener).toHaveBeenCalledTimes(2);
});

it('detects a cycle that appears only in an IF branch', () => {
  const e = createCycleEngine();
  e.setCells({ B1: '=IF(1,2,A1)', A1: '=B1' });
  expect(e.findCycles()).toEqual([['A1', 'B1', 'A1']]);
});

it('terminates on 100,000 nodes without recursion', () => {
  const n = 100_000;
  const nodes = Array.from({ length: n }, (_, i) => `N${i}`);
  const graph = (node: string) => [`N${(Number(node.slice(1)) + 1) % n}`];
  const cycles = findCyclesInGraph(nodes, graph);
  expect(cycles).toHaveLength(1);
  expect(cycles[0]).toHaveLength(n + 1);
  const chain = findCyclesInGraph(nodes, (node) => {
    const i = Number(node.slice(1));
    return i + 1 < n ? [`N${i + 1}`] : [];
  });
  expect(chain).toEqual([]);
}, 30000);
