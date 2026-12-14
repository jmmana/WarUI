import { describe, expect, it } from 'vitest';
import { createEditGuard } from './remote-edit-guard.js';

const change = { rowId: 'r1', field: 'a', value: 2 };

describe('createEditGuard', () => {
  it('applies changes to cells that are not being edited', () => {
    const g = createEditGuard();
    const seen: unknown[] = [];
    const r = g.applyRemoteChanges([change], {
      apply: (c) => seen.push(c.value),
    });
    expect(r.applied).toHaveLength(1);
    expect(seen).toEqual([2]);
  });
  it('defers a change to an open editor and releases it after', () => {
    const g = createEditGuard();
    g.beginEdit('r1', 'a');
    const conflicts: string[] = [];
    const r = g.applyRemoteChanges([change], {
      apply: () => {
        throw new Error('must not apply');
      },
      onEditingConflict: (c) => conflicts.push(c.policy),
    });
    expect(r.deferred).toHaveLength(1);
    expect(conflicts).toEqual(['defer']);
    expect(g.endEdit('r1', 'a')).toEqual([change]);
    expect(g.endEdit('r1', 'a')).toEqual([]);
  });
  it('overwrite applies and prompt reports', () => {
    const g = createEditGuard();
    g.beginEdit('r1', 'a');
    const ow = g.applyRemoteChanges([change], {
      policy: 'overwrite',
      apply: () => {},
    });
    expect(ow.applied).toHaveLength(1);
    const pr = g.applyRemoteChanges([change], {
      policy: 'prompt',
      apply: () => {},
    });
    expect(pr.prompted).toHaveLength(1);
  });
  it('replays structural changes in order since a sequence', () => {
    const g = createEditGuard();
    g.recordStructural({ kind: 'row-add', id: 'r9', index: 0 });
    const s = g.recordStructural({ kind: 'column-move', id: 'a', index: 2 });
    expect(g.getStructuralChanges(0).map((c) => c.seq)).toEqual([1, 2]);
    expect(g.getStructuralChanges(s - 1)).toHaveLength(1);
  });
});
