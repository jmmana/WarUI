import { describe, expect, it, vi } from 'vitest';
import {
  BulkSelection,
  MultiValueModel,
  type BulkOption,
  type MultiValueConfig,
} from './index.js';

const options: BulkOption<string>[] = [
  { value: 'a', group: 'g1' },
  { value: 'b', group: 'g1' },
  { value: 'c', group: 'g1', disabled: true },
  { value: 'd', group: 'g2' },
  { value: 'e', group: 'g2' },
];

function make(
  config: MultiValueConfig<string> = {},
  extra: Partial<ConstructorParameters<typeof BulkSelection<string>>[0]> = {},
) {
  const model = new MultiValueModel<string>(config);
  const said: string[] = [];
  const bulk = new BulkSelection<string>({
    model,
    options: () => options,
    visible: () => options.filter((o) => o.value !== 'e' && o.value !== 'd'),
    onAnnounce: (m) => said.push(m),
    ...extra,
  });
  return { model, bulk, said };
}

describe('select all and clear', () => {
  it('selects everything except disabled and reports the skip', () => {
    const { model, bulk, said } = make();
    const r = bulk.selectAll();
    expect(model.values).toEqual(['a', 'b', 'd', 'e']);
    expect(r).toMatchObject({
      applied: true,
      skipped: { disabled: 1 },
      truncated: false,
    });
    expect(said).toEqual(['4 selected']);
  });

  it('respects the maximum and reports truncation', () => {
    const { model, bulk, said } = make({ maxSelected: 2 });
    const r = bulk.selectAll();
    expect(model.values).toEqual(['a', 'b']);
    expect(r.truncated).toBe(true);
    expect(r.skipped.limit).toBe(2);
    expect(said[0]).toContain('Maximum reached');
    expect(bulk.canRun('selectAll')).toBe(false);
  });

  it('selects only visible options', () => {
    const { model, bulk } = make();
    bulk.selectAll('visible');
    expect(model.values).toEqual(['a', 'b']);
    bulk.selectAll();
    bulk.clearAll('visible');
    expect(model.values).toEqual(['d', 'e']);
  });

  it('clear keeps locked values', () => {
    const { model, bulk } = make({ defaultValue: ['a', 'b'], locked: ['a'] });
    const r = bulk.clearAll();
    expect(model.values).toEqual(['a']);
    expect(r.skipped.locked).toBe(1);
    expect(bulk.clearAll().applied).toBe(false);
  });

  it('invert flips within the scope and skips disabled', () => {
    const { model, bulk } = make({ defaultValue: ['a'] });
    bulk.invert();
    expect(model.values).toEqual(['b', 'd', 'e']);
  });
});

describe('tri-state and counts', () => {
  it('reports none, some and all, ignoring disabled options', () => {
    const { model, bulk } = make();
    expect(bulk.state()).toBe('none');
    model.select('a');
    expect(bulk.state()).toBe('some');
    bulk.selectAll();
    expect(bulk.state()).toBe('all');
    expect(bulk.state('visible')).toBe('all');
  });

  it('summarizes with a server total', () => {
    const { bulk } = make({ defaultValue: ['a'] }, { total: () => 500 });
    expect(bulk.summary).toEqual({
      selected: 1,
      total: 500,
      allMatching: false,
    });
  });
});

describe('groups', () => {
  it('selects and deselects a group and shows its state and count', () => {
    const { model, bulk } = make();
    bulk.selectGroup('g1');
    expect(model.values).toEqual(['a', 'b']);
    expect(bulk.groupState('g1')).toBe('all');
    expect(bulk.groupState('g2')).toBe('none');
    expect(bulk.groupCount('g1')).toEqual({ selected: 2, total: 3 });
    bulk.deselectGroup('g1');
    expect(model.values).toEqual([]);
  });

  it('applies a per-group limit', () => {
    const { model, bulk } = make(
      {},
      { groupLimit: (g) => (g === 'g2' ? 1 : undefined) },
    );
    const r = bulk.selectGroup('g2');
    expect(model.values).toEqual(['d']);
    expect(r.skipped.limit).toBe(1);
    expect(bulk.groupState('g2')).toBe('some');
  });
});

describe('lifecycle, undo and remote', () => {
  it('can cancel a bulk change', () => {
    const { model, bulk } = make({}, { beforeBulk: () => false });
    expect(bulk.selectAll().canceled).toBe(true);
    expect(model.size).toBe(0);
  });

  it('undoes and redoes bulk changes', () => {
    const { model, bulk } = make();
    bulk.selectAll();
    bulk.clearAll();
    expect(bulk.undo()).toBe(true);
    expect(model.size).toBe(4);
    expect(bulk.undo()).toBe(true);
    expect(model.size).toBe(0);
    expect(bulk.undo()).toBe(false);
    expect(bulk.redo()).toBe(true);
    expect(model.size).toBe(4);
    bulk.clearAll();
    expect(bulk.canRun('redo')).toBe(false);
  });

  it('offers escalation to all matching and tracks exclusions', () => {
    const { bulk } = make({}, { total: () => 100 });
    expect(bulk.needsEscalation).toEqual({ loaded: 5, total: 100 });
    bulk.selectAllMatching();
    bulk.exclude('x');
    bulk.exclude('x');
    expect(bulk.summary.selected).toBe(99);
    bulk.include('x');
    expect(bulk.summary.selected).toBe(100);
    bulk.resetMatching();
    expect(bulk.allMatching).toBe(false);
  });

  it('runs async actions with progress, failures and cancel', async () => {
    const { bulk } = make();
    const progress = vi.fn();
    const ok = await bulk.runAsync(
      ['a', 'b', 'c'],
      (v) => (v === 'b' ? Promise.reject(new Error('x')) : Promise.resolve()),
      { onProgress: progress },
    );
    expect(ok.done).toBe(3);
    expect(ok.failed.map((f) => f.value)).toEqual(['b']);
    expect(progress).toHaveBeenLastCalledWith(3, 3);
    const controller = new AbortController();
    const cancelled = await bulk.runAsync(
      ['a', 'b', 'c'],
      (v) => {
        if (v === 'a') controller.abort();
        return Promise.resolve();
      },
      { signal: controller.signal },
    );
    expect(cancelled.canceled).toBe(true);
    expect(cancelled.done).toBe(1);
  });
});
