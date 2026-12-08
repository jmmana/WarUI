import { describe, expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import {
  createEditLifecycle,
  type EditEvent,
  type EditLifecycleOptions,
} from './edit-lifecycle.js';

interface Row {
  id: string;
  name: string;
  qty: number;
}

function make(overrides: EditLifecycleOptions<Row> = {}) {
  const api = createGrid<Row>({
    batching: 'sync',
    getRowId: (r) => r.id,
    rows: [
      { id: '1', name: 'ada', qty: 2 },
      { id: '2', name: 'bob', qty: 3 },
    ],
    columns: [
      { id: 'name', field: 'name' },
      { id: 'qty', field: 'qty' },
    ],
  });
  const log: string[] = [];
  const events: EditEvent<Row>[] = [];
  const rec = (e: EditEvent<Row>) => {
    log.push(e.type);
    events.push(e);
  };
  const announced: string[] = [];
  const lc = createEditLifecycle<Row>(api, {
    columns: [
      { id: 'name', editable: true },
      { id: 'qty', editable: true },
    ],
    onBeforeEditStart: rec,
    onEditStart: rec,
    onEditorValueChanging: rec,
    onBeforeCommit: rec,
    onCommit: rec,
    onEditCancel: rec,
    onEditEnd: rec,
    announce: (t) => announced.push(t),
    ...overrides,
  });
  return { api, lc, log, events, announced };
}

describe('edit lifecycle events', () => {
  it('fires the commit sequence in order', () => {
    const { lc, log, api } = make();
    lc.startEditing('1', 'name', 'keyboard');
    lc.setEditorValue('x');
    lc.setEditorValue('xy');
    expect(lc.commit('keyboard')).toBe(true);
    expect(log).toEqual([
      'beforeEditStart',
      'editStart',
      'editorValueChanging',
      'editorValueChanging',
      'beforeCommit',
      'commit',
      'editEnd',
    ]);
    expect(api.getRowNode('1')?.data.name).toBe('xy');
  });

  it('fires editCancel then editEnd on cancel', () => {
    const { lc, log, api } = make();
    lc.startEditing('1', 'name');
    lc.setEditorValue('zzz');
    lc.cancel();
    expect(log.slice(-2)).toEqual(['editCancel', 'editEnd']);
    expect(api.getRowNode('1')?.data.name).toBe('ada');
    expect(lc.isEditing()).toBe(false);
  });

  it('preventDefault on beforeEditStart stops the editor and announces', () => {
    const { lc, log, announced } = make({
      onBeforeEditStart: (e) => e.preventDefault(),
    });
    expect(lc.startEditing('1', 'name')).toBe(false);
    expect(lc.isEditing()).toBe(false);
    expect(log).toEqual([]);
    expect(announced).toHaveLength(1);
  });

  it('preventDefault on beforeCommit keeps the editor open', () => {
    const { lc, log, api, announced } = make({
      onBeforeCommit: (e) => e.preventDefault(),
    });
    lc.startEditing('1', 'name');
    lc.setEditorValue('new');
    expect(lc.commit()).toBe(false);
    expect(lc.isEditing()).toBe(true);
    expect(log).not.toContain('commit');
    expect(announced).toHaveLength(1);
    expect(api.getRowNode('1')?.data.name).toBe('ada');
  });

  it('stores the value set in beforeCommit', () => {
    const { lc, api, events } = make({
      onBeforeCommit: (e) => e.setValue(String(e.newValue).toUpperCase()),
    });
    lc.startEditing('1', 'name');
    lc.setEditorValue('grace');
    lc.commit();
    expect(api.getRowNode('1')?.data.name).toBe('GRACE');
    const commit = events.find((e) => e.type === 'commit');
    expect(commit?.newValue).toBe('GRACE');
    expect(commit?.oldValue).toBe('ada');
  });

  it('includes row, column, values and source in every payload', () => {
    const { lc, events } = make();
    lc.startEditing('2', 'qty', 'pointer');
    lc.setEditorValue('9', 'keyboard');
    lc.commit('blur');
    for (const e of events) {
      expect(e.rowId).toBe('2');
      expect(e.columnId).toBe('qty');
      expect(e.row.name).toBe('bob');
      expect('oldValue' in e && 'newValue' in e).toBe(true);
    }
    expect(events[0]?.source).toBe('pointer');
    expect(events.find((e) => e.type === 'editorValueChanging')?.source).toBe(
      'keyboard',
    );
    expect(events.find((e) => e.type === 'commit')?.newValue).toBe(9);
    expect(events.find((e) => e.type === 'commit')?.source).toBe('blur');
  });

  it('uses source api for programmatic edits', () => {
    const { lc, events, api } = make();
    expect(lc.setCellValue('1', 'name', 'neo')).toBe(true);
    expect(events.every((e) => e.source === 'api')).toBe(true);
    expect(api.getRowNode('1')?.data.name).toBe('neo');
    lc.startEditing('2', 'name');
    expect(events.at(-1)?.source).toBe('api');
  });

  it('setCellValue cancels when the commit is vetoed', () => {
    const { lc, log } = make({ onBeforeCommit: (e) => e.preventDefault() });
    expect(lc.setCellValue('1', 'name', 'neo')).toBe(false);
    expect(lc.isEditing()).toBe(false);
    expect(log.slice(-2)).toEqual(['editCancel', 'editEnd']);
  });

  it('does not emit events for a non editable cell', () => {
    const { lc, log } = make({ columns: [{ id: 'name', editable: false }] });
    expect(lc.startEditing('1', 'name')).toBe(false);
    expect(log).toEqual([]);
  });

  it('keeps the editor open for an invalid number', () => {
    const { lc, log } = make();
    lc.startEditing('1', 'qty');
    lc.setEditorValue('abc');
    expect(lc.commit()).toBe(false);
    expect(lc.isEditing()).toBe(true);
    expect(log).not.toContain('commit');
  });

  it('reports a throwing handler and continues', () => {
    const errors: unknown[] = [];
    const { lc, api } = make({
      onError: (e) => errors.push(e),
      onBeforeCommit: () => {
        throw new Error('boom');
      },
    });
    lc.startEditing('1', 'name');
    lc.setEditorValue('ok');
    expect(lc.commit()).toBe(true);
    expect(errors).toHaveLength(1);
    expect(api.getRowNode('1')?.data.name).toBe('ok');
  });

  it('queues an edit started from inside a handler', () => {
    let started = false;
    let result: boolean | undefined;
    const { lc, log } = make();
    const { lc: lc2, log: log2 } = make({
      onEditStart: (e) => {
        if (!started && e.rowId === '1') {
          started = true;
          result = lc2.startEditing('2', 'name');
        }
      },
    });
    expect(lc.startEditing('1', 'name')).toBe(true);
    expect(log).toEqual(['beforeEditStart', 'editStart']);
    lc2.startEditing('1', 'name');
    expect(result).toBe(false);
    expect(lc2.getEditingCell()?.rowId).toBe('2');
    expect(log2).toContain('commit');
  });

  it('commits the running edit when another starts', () => {
    const { lc, log } = make();
    lc.startEditing('1', 'name');
    lc.startEditing('2', 'name');
    expect(log).toEqual([
      'beforeEditStart',
      'editStart',
      'beforeCommit',
      'commit',
      'editEnd',
      'beforeEditStart',
      'editStart',
    ]);
  });

  it('reports editCancel and editEnd when the row is removed', () => {
    const { lc, log, api } = make();
    lc.startEditing('1', 'name');
    api.setRows([{ id: '2', name: 'bob', qty: 3 }]);
    expect(log.slice(-2)).toEqual(['editCancel', 'editEnd']);
    expect(lc.isEditing()).toBe(false);
  });
});
