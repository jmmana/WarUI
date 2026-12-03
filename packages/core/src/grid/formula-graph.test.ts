import { expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import {
  createRecalcEngine,
  type RecalcInput,
  type RecalculatedEvent,
} from './formula-graph.js';

const sortedCells = (e: RecalculatedEvent) => [...e.changedCells].sort();

it('recalculates only the transitive dependents of an edit', () => {
  const engine = createRecalcEngine();
  engine.setCells({ A1: 2, B1: 3, C1: '=A1*B1', D1: '=C1+1', E1: '=B1' });
  expect(engine.getValue('C1')).toBe(6);
  const event = engine.setCell('A1', 4);
  expect(sortedCells(event)).toEqual(['C1', 'D1']);
  expect(event.evaluations).toBe(2);
  expect(engine.getValue('D1')).toBe(13);
  expect(engine.getValue('E1')).toBe(3);
});

it('does nothing for a cell without dependents', () => {
  const engine = createRecalcEngine();
  engine.setCell('A1', 1);
  const listener = vi.fn();
  engine.on('recalculated', listener);
  const before = engine.getEvaluationCount();
  const event = engine.setCell('Z9', 5);
  expect(event.changedCells).toEqual([]);
  expect(engine.getEvaluationCount()).toBe(before);
  expect(listener).not.toHaveBeenCalled();
});

it('evaluates a diamond once, in topological order', () => {
  const engine = createRecalcEngine();
  engine.setCells({ A1: 1, B1: '=A1+1', C1: '=A1*2', D1: '=B1+C1' });
  const listener = vi.fn();
  engine.on('recalculated', listener);
  const event = engine.setCell('A1', 5);
  expect(event.evaluations).toBe(3);
  expect(event.changedCells).toHaveLength(3);
  expect(event.changedCells[2]).toBe('D1');
  expect(engine.getValue('D1')).toBe(16);
  expect(listener).toHaveBeenCalledWith(event);
});

it('tracks range dependencies, including cells that were empty', () => {
  const engine = createRecalcEngine();
  engine.setCells({ A1: 1, A2: 2, B1: '=SUM(A1:A3)' });
  expect(engine.getValue('B1')).toBe(3);
  expect(engine.getPrecedents('B1')).toEqual(['A1', 'A2', 'A3']);
  expect(sortedCells(engine.setCell('A3', 10))).toEqual(['B1']);
  expect(engine.getValue('B1')).toBe(13);
  expect(engine.setCell('A4', 10).changedCells).toEqual([]);
});

it('removes edges when a formula is replaced by a constant', () => {
  const engine = createRecalcEngine();
  engine.setCells({ A1: 1, C1: '=A1' });
  engine.setCell('C1', 5);
  expect(engine.getPrecedents('C1')).toEqual([]);
  expect(engine.getDependents('A1')).toEqual([]);
  expect(engine.setCell('A1', 9).changedCells).toEqual([]);
  expect(engine.getValue('C1')).toBe(5);
});

it('handles a bulk edit in one pass', () => {
  const engine = createRecalcEngine();
  engine.setCells({ A1: 1, A2: 1, B1: '=A1+A2' });
  const listener = vi.fn();
  engine.on('recalculated', listener);
  const event = engine.setCells({ A1: 10, A2: 20 });
  expect(event.evaluations).toBe(1);
  expect(listener).toHaveBeenCalledOnce();
  expect(engine.getValue('B1')).toBe(30);
});

it('lists direct and transitive neighbours', () => {
  const engine = createRecalcEngine();
  engine.setCells({ A1: 1, B1: '=A1', C1: '=B1' });
  expect(engine.getDependents('A1')).toEqual(['B1', 'C1']);
  expect(engine.getDependents('A1', { direct: true })).toEqual(['B1']);
  expect(engine.getPrecedents('C1')).toEqual(['A1', 'B1']);
  expect(engine.getPrecedents('C1', { direct: true })).toEqual(['B1']);
});

it('recalculates every formula on a full pass', () => {
  const engine = createRecalcEngine();
  engine.setCells({ A1: 1, B1: '=A1', C1: '=B1', D1: '=A1' });
  const event = engine.recalculate({ full: true });
  expect(event.full).toBe(true);
  expect(event.evaluations).toBe(3);
  expect(sortedCells(event)).toEqual(['B1', 'C1', 'D1']);
  expect(engine.recalculate().changedCells).toEqual([]);
});

it('reports cycles and formula errors as values', () => {
  const engine = createRecalcEngine();
  engine.setCell('A1', '=B1');
  engine.setCell('B1', '=A1');
  expect(engine.getValue('A1')).toEqual({ error: '#CYCLE!' });
  expect(engine.getValue('B1')).toEqual({ error: '#CYCLE!' });
  engine.setCell('C1', '=1/0');
  expect(engine.getValue('C1')).toEqual({ error: '#DIV/0!' });
  engine.setCell('C2', '=FOO(1)');
  expect(engine.getValue('C2')).toEqual({ error: '#NAME?' });
  engine.setCell('C3', '=');
  expect(engine.getValue('C3')).toBe('=');
});

it('validates addresses and options', () => {
  const engine = createRecalcEngine();
  expect(() => engine.setCell('1A', 1)).toThrow(GridConfigError);
  expect(() => engine.setCell('A1', Number.NaN)).toThrow(GridConfigError);
  expect(() => createRecalcEngine({ formulas: { maxRangeCells: 0 } })).toThrow(
    GridConfigError,
  );
  expect(
    createRecalcEngine({
      formulas: { debugFlashRecalc: true },
    }).isFlashEnabled(),
  ).toBe(true);
});

it('matches a full rebuild over randomized edits and reports exact dependents', () => {
  let seed = 13;
  const rand = (n: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed % n;
  };
  const inputs = new Map<string, RecalcInput>();
  const engine = createRecalcEngine();
  const formula = (i: number) => {
    const parts = [`A${1 + rand(10)}`];
    if (i > 1 && rand(2)) parts.push(`B${1 + rand(i - 1)}`);
    return `=${parts.join('+')}+1`;
  };
  for (let i = 1; i <= 10; i++) {
    inputs.set(`A${i}`, i);
    inputs.set(`B${i}`, formula(i));
  }
  engine.setCells(Object.fromEntries(inputs));
  for (let step = 0; step < 200; step++) {
    if (rand(3)) {
      const address = `A${1 + rand(10)}`;
      const expected = engine.getDependents(address);
      const value = rand(100);
      inputs.set(address, value);
      const event = engine.setCell(address, value);
      expect(sortedCells(event)).toEqual([...expected].sort());
      expect(event.evaluations).toBe(event.changedCells.length);
    } else {
      const i = 1 + rand(10);
      const next = rand(2) ? formula(i) : rand(50);
      inputs.set(`B${i}`, next);
      engine.setCell(`B${i}`, next);
    }
    const fresh = createRecalcEngine();
    fresh.setCells(Object.fromEntries(inputs));
    for (const address of inputs.keys())
      expect(engine.getValue(address)).toEqual(fresh.getValue(address));
  }
});
