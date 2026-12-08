// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';
import type { WarGridChangesOptions } from './element-changes.js';
import {
  validationFromAnnotations,
  validationFromJsonSchema,
} from './schema-adapters.js';

type Row = { id: number; name: string; qty: number; v?: number };
defineWarGrid();
afterEach(() => document.body.replaceChildren());

/** A rejection as `send` reports it: an error with a status. */
const failure = (details: object) =>
  Object.assign(new Error('failed'), details);

const tick = (ms = 5) => new Promise((resolve) => setTimeout(resolve, ms));

const mount = (
  changes: WarGridChangesOptions,
  props: Partial<WarGridElement<Row>> = {},
) => {
  const element = document.createElement('war-grid') as WarGridElement<Row>;
  element.columns = [
    { id: 'name', field: 'name', header: 'Name', editable: true },
    { id: 'qty', field: 'qty', header: 'Qty', editable: true },
  ];
  element.rowData = [
    { id: 1, name: 'Ada', qty: 2, v: 1 },
    { id: 2, name: 'Bo', qty: 4, v: 1 },
  ];
  element.gridOptions = { getRowId: (row) => row.id };
  element.changes = changes;
  Object.assign(element, props);
  document.body.append(element);
  return element;
};
const type = (element: WarGridElement<Row>, text: string, row = '1') => {
  expect(element.startEditing(row, 'qty')).toBe(true);
  const input = element.querySelector<HTMLInputElement>(
    '[role=gridcell] input',
  )!;
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  element.stopEditing();
};
const rows = (element: WarGridElement<Row>) =>
  element.api!.getState().rows.map((row) => [row.id, row.name, row.qty]);

describe('change tracking and history', () => {
  it('tracks edits, additions and deletions and rolls them back', async () => {
    const element = mount({ controls: true, historyPanel: true });
    const api = element.changesApi!;
    const original = rows(element);
    type(element, '9');
    api.addRow({ id: 3, name: 'Cy', qty: 1 });
    api.removeRows(['2']);
    expect(api.getPendingChanges().map((change) => change.type)).toEqual([
      'updated',
      'added',
      'deleted',
    ]);
    await tick();
    expect(element.querySelector('.wg-changes')!.textContent).toContain(
      'Changes: 3',
    );
    expect(element.querySelector('.is-dirty')).not.toBeNull();
    api.rollbackTransaction();
    expect(rows(element)).toEqual(original);
    expect(api.hasChanges()).toBe(false);
  });

  it('is clean again when the original value is typed back', () => {
    const element = mount({});
    type(element, '9');
    type(element, '2');
    expect(element.changesApi!.getRowState('1')).toBe('unchanged');
  });

  it('undoes, redoes, groups and trims', async () => {
    const trimmed = vi.fn();
    const element = mount({ maxSteps: 2, onHistoryTrimmed: trimmed });
    const api = element.changesApi!;
    type(element, '7');
    element
      .querySelector('.wg-grid')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true }));
    await tick();
    expect(rows(element)[0]![2]).toBe(2);
    await api.redo();
    expect(rows(element)[0]![2]).toBe(7);
    api.beginHistoryGroup('Bulk');
    api.setValues('1', { qty: 8 });
    api.setValues('2', { qty: 8 });
    api.endHistoryGroup();
    await api.undo();
    expect(rows(element).map((row) => row[2])).toEqual([7, 4]);
    api.setValues('1', { qty: 10 });
    api.setValues('1', { qty: 11 });
    expect(trimmed).toHaveBeenCalled();
    expect(api.historyState()).toMatchObject({ undo: 2, redo: 0 });
  });
});

describe('review fixes', () => {
  it('keeps pending changes when the options object is rebuilt', async () => {
    const send = vi.fn(() => Promise.resolve());
    const element = mount({ controls: true, sync: { send } });
    const api = element.changesApi!;
    type(element, '9');
    // What a framework does on every render.
    const later = vi.fn(() => Promise.resolve());
    element.changes = { controls: true, sync: { send: later } };
    expect(element.changesApi).toBe(api);
    expect(api.getPendingChanges()).toHaveLength(1);
    await api.save();
    expect(send).not.toHaveBeenCalled();
    expect(later).toHaveBeenCalledTimes(1);
  });

  it('follows a row whose id the server assigns', async () => {
    const send = vi.fn((change: { row: object }) =>
      Promise.resolve({ ...change.row, id: 77 }),
    );
    const element = mount({ sync: { send, undoSaved: 'on' } });
    const api = element.changesApi!;
    api.addRow({ id: -1, name: 'New', qty: 1 });
    await api.save();
    expect(rows(element).at(-1)).toEqual([77, 'New', 1]);
    expect(api.hasChanges()).toBe(false);
    await api.save();
    expect(send).toHaveBeenCalledTimes(1);
    expect(api.getHistory()[0]!.operations[0]!.rowId).toBe('77');
  });

  it('does not save automatically a value that fails validation', async () => {
    const send = vi.fn(() => Promise.resolve());
    const element = mount(
      { sync: { mode: 'auto', send } },
      {
        validation: {
          invalidEdit: 'keep',
          validators: {
            qty: [
              (value) => Promise.resolve(Number(value) > 5 ? 'Too many' : ''),
            ],
          },
        },
      },
    );
    type(element, '9');
    await tick(20);
    expect(send).not.toHaveBeenCalled();
    type(element, '3');
    await tick(20);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('names history steps in the language of the grid', () => {
    const element = mount({}, { locale: 'es' });
    element.changesApi!.removeRows(['2']);
    expect(element.changesApi!.getHistory()[0]!.label).toBe('Eliminar filas');
  });

  it('refuses grouping, which replaces the rows of the grid', () => {
    const failed = vi.fn();
    document.body.addEventListener('war-error', failed, { once: true });
    mount({}, { grouping: { groupBy: ['name'] } });
    expect(failed).toHaveBeenCalled();
  });
});

describe('paste', () => {
  const rules = { qty: [{ rule: 'min', value: 1 } as const] };

  it.each([
    ['reject', { applied: 0, skipped: 4, flagged: 0 }, 2],
    ['valid', { applied: 3, skipped: 1, flagged: 0 }, 2],
    ['flag', { applied: 3, skipped: 0, flagged: 1 }, 0],
  ] as const)('applies the %s policy', async (policy, result, second) => {
    const element = mount({ paste: { policy } }, { validation: { rules } });
    const api = element.changesApi!;
    await expect(
      api.paste('Zed\t0\nYo\t5', { rowId: '1', columnId: 'name' }),
    ).resolves.toEqual(result);
    expect(element.api!.getState().rows[0]!.qty).toBe(second);
    if (result.applied) {
      await api.undo();
      expect(rows(element)).toEqual([
        [1, 'Ada', 2],
        [2, 'Bo', 4],
      ]);
    }
  });
});

describe('saving', () => {
  it('rolls back a rejected save', async () => {
    const element = mount({
      sync: {
        mode: 'auto',
        onFailure: 'rollback',
        send: () => Promise.reject(failure({ status: 403, message: 'Denied' })),
      },
    });
    type(element, '9');
    expect(rows(element)[0]![2]).toBe(9);
    await tick();
    expect(rows(element)[0]![2]).toBe(2);
    expect(element.querySelector('.wg-banner')!.textContent).toContain(
      'Denied',
    );
  });

  it('retries transient errors and keeps cancelled rows dirty', async () => {
    let calls = 0;
    const element = mount({
      sync: {
        retry: { backoff: () => 1 },
        send: () => {
          if (++calls < 3) return Promise.reject(failure({ status: 503 }));
          return Promise.resolve();
        },
      },
    });
    const api = element.changesApi!;
    type(element, '9');
    await expect(api.save()).resolves.toMatchObject({ saved: ['1'] });
    expect(calls).toBe(3);
    expect(api.hasChanges()).toBe(false);

    element.changes = {
      sync: { send: () => new Promise(() => {}) },
    };
    element.changesApi!.setValues('2', { qty: 40 });
    const controller = new AbortController();
    controller.abort();
    await expect(
      element.changesApi!.save({ signal: controller.signal }),
    ).resolves.toMatchObject({ cancelled: ['2'] });
    expect(element.changesApi!.hasChanges()).toBe(true);
  });

  it('reports a conflict and resolves it per field', async () => {
    const sent: unknown[] = [];
    const element = mount({
      sync: {
        versionField: 'v',
        log: { redact: ['name'] },
        send: (change, { version }) => {
          sent.push(version);
          return version === 1
            ? Promise.reject(
                failure({
                  status: 409,
                  server: { id: 1, name: 'Eve', qty: 5, v: 2 },
                }),
              )
            : Promise.resolve({ ...change.row, v: 3 });
        },
      },
    });
    const api = element.changesApi!;
    type(element, '9');
    await api.save();
    const [conflict] = api.getConflicts();
    expect(conflict!.fields).toMatchObject([
      { field: 'name', auto: 'theirs' },
      { field: 'qty', mine: 9, theirs: 5, auto: undefined },
    ]);
    api.resolveConflict('1', { qty: 'mine' });
    await tick();
    expect(sent).toEqual([1, 2]);
    expect(rows(element)[0]).toEqual([1, 'Eve', 9]);
    expect(api.exportTransactionLog()).toContain('"***"');
  });

  it('saves the undo of a saved change', async () => {
    const sent: number[] = [];
    const element = mount({
      sync: {
        undoSaved: 'on',
        send: (change) => {
          sent.push(change.row['qty'] as number);
          return Promise.resolve();
        },
      },
    });
    const api = element.changesApi!;
    type(element, '9');
    await api.save();
    await tick();
    await api.undo();
    expect(sent).toEqual([9, 2]);
    expect(api.hasChanges()).toBe(false);
  });
});

describe('schema adapters', () => {
  it('derives rules from a JSON Schema and lists the rest', () => {
    const schema = {
      type: 'object',
      required: ['name'],
      oneOf: [],
      properties: {
        qty: { type: 'integer', minimum: 1, multipleOf: 2 },
      },
      dependentRequired: { qty: ['name'] },
    };
    const out = validationFromJsonSchema(schema);
    expect(out.rules['qty']).toEqual([
      { rule: 'integer' },
      { rule: 'min', value: 1 },
    ]);
    expect(out.rules['name']).toEqual([{ rule: 'required' }]);
    expect(out.unsupported).toEqual(['oneOf', 'properties.qty.multipleOf']);
    expect(out.rowValidators).toHaveLength(1);
    expect(() => validationFromJsonSchema(schema, { strict: true })).toThrow(
      /multipleOf/,
    );
  });

  it('maps DataAnnotations metadata', () => {
    const out = validationFromAnnotations({
      version: 1,
      fields: {
        name: [
          { type: 'Required', errorMessage: 'Name it' },
          { type: 'StringLength', maximumLength: 5, minimumLength: 2 },
          { type: 'CreditCard' },
        ],
        qty: [{ type: 'Range', minimum: 1, maximum: 9 }],
      },
    });
    expect(out.rules['name']![0]).toMatchObject({ message: 'Name it' });
    expect(out.rules['name']).toHaveLength(3);
    expect(out.rules['qty']).toHaveLength(2);
    expect(out.unsupported).toEqual(['name.CreditCard']);
  });
});
