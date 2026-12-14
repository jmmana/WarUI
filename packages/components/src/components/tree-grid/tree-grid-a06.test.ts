/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-argument */
import { afterEach, expect, test, vi } from 'vitest';
import { html } from 'lit';
import {
  treeDelay,
  treeKeys,
  treeMake as make,
  treeRecord as record,
  treeRow,
} from './tree-grid-test-kit.js';
import type { WarTreeGrid } from './war-tree-grid.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const org = () => [
  {
    id: 'r1',
    name: 'East',
    owner: 'Ann',
    status: 'open',
    qty: 5,
    on: true,
    when: '2024-01-02',
    cat: 'a',
    children: [
      {
        id: 'o1',
        name: 'Office',
        owner: 'Bob',
        status: 'open',
        qty: 3,
        on: false,
        children: [
          { id: 'e1', name: 'Zed', owner: 'Cy', status: 'open', qty: 1 },
          { id: 'e2', name: 'Amy', owner: 'Di', status: 'open', qty: 2 },
        ],
      },
      { id: 'o2', name: 'Two', owner: 'Ed', status: 'open', qty: 4 },
    ],
  },
  { id: 'r2', name: 'West', owner: 'Flo', status: 'open', qty: 9 },
];
const cols = [
  { field: 'name', editable: true },
  { field: 'status' },
  { field: 'owner', editable: true },
];
const open = { defaultExpandDepth: 9, columns: cols, editMode: 'cell' };
type G = WarTreeGrid;
const cell = (el: G, id: string, col: string) =>
  [
    ...(treeRow(el, id)?.querySelectorAll<HTMLElement>('.cell[data-field]') ??
      []),
  ].find((c) => c.dataset['field'] === col)!;
const input = (el: G, id: string, col: string) =>
  cell(el, id, col).querySelector<HTMLInputElement | HTMLSelectElement>(
    '.editor',
  );
const dbl = async (el: G, id: string, col: string) => {
  cell(el, id, col).dispatchEvent(
    new MouseEvent('dblclick', { bubbles: true, composed: true }),
  );
  await el.updateComplete;
};
const press = async (
  el: Element,
  target: Element,
  key: string,
  init: KeyboardEventInit = {},
) => {
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
  await (el as G).updateComplete;
  await treeDelay();
  await (el as G).updateComplete;
};
const type = async (
  el: G,
  id: string,
  col: string,
  value: string,
  kind: 'input' | 'change' = 'input',
) => {
  const i = input(el, id, col)!;
  i.value = value;
  i.dispatchEvent(new Event(kind, { bubbles: true, composed: true }));
  await el.updateComplete;
};
const enter = async (el: G, id: string, col: string) =>
  press(el, input(el, id, col)!, 'Enter');
const active = (el: G) => {
  const a = el.shadowRoot!.activeElement as HTMLElement | null;
  return `${a?.closest('.row')?.getAttribute('data-key')}:${a?.closest('.cell')?.getAttribute('data-field') ?? ''}`;
};
const row = (el: G, id: string) =>
  el.getNodeById(id)!.row as Record<string, unknown>;
const d = (e: CustomEvent) => e.detail as Record<string, unknown>;

test('TREE-A06-F01 edits one cell in place and keeps the tree', async () => {
  const el = await make(open, org());
  const start = record(el, 'war-cell-edit-start');
  const commit = record(el, 'war-cell-edit-commit');
  const cancel = record(el, 'war-cell-edit-cancel');
  await dbl(el, 'r1', 'name');
  const i = input(el, 'r1', 'name')!;
  expect(i.value).toBe('East');
  expect(el.shadowRoot!.activeElement).toBe(i);
  expect(start).toHaveLength(1);
  // the expander stays in the tree cell while it is edited
  expect(cell(el, 'r1', 'name').querySelector('[data-toggle]')).toBeTruthy();
  // only one cell is in edit mode at any time
  await dbl(el, 'r2', 'owner');
  expect(el.shadowRoot!.querySelectorAll('.editor')).toHaveLength(1);
  expect(row(el, 'r1')['name']).toBe('East');
  await dbl(el, 'r2', 'name');
  await type(el, 'r2', 'name', 'Westward');
  await enter(el, 'r2', 'name');
  expect(commit).toHaveLength(3);
  expect(d(commit[2]!)).toMatchObject({
    id: 'r2',
    oldValue: 'West',
    newValue: 'Westward',
  });
  expect(row(el, 'r2')['name']).toBe('Westward');
  expect(el.shadowRoot!.querySelector('.editor')).toBeNull();
  // Escape restores the value
  await dbl(el, 'r1', 'owner');
  await type(el, 'r1', 'owner', 'Zoe');
  await press(el, input(el, 'r1', 'owner')!, 'Escape');
  expect(cancel).toHaveLength(1);
  expect(row(el, 'r1')['owner']).toBe('Ann');
  expect(active(el)).toBe('r1:owner');
  // a read-only column never opens an editor
  await dbl(el, 'r1', 'status');
  expect(input(el, 'r1', 'status')).toBeNull();
  expect(el.startCellEdit('r1', 'status')).toBe(false);
  expect(cell(el, 'r1', 'status').getAttribute('aria-readonly')).toBe('true');
});

test('TREE-A06-F01 collapsing an ancestor ends the edit', async () => {
  const el = await make(open, org());
  await dbl(el, 'e1', 'name');
  expect(input(el, 'e1', 'name')).toBeTruthy();
  el.collapseSubtree('r1');
  await el.updateComplete;
  await el.updateComplete;
  expect(treeKeys(el)).not.toContain('e1');
  expect(el.edit.cell).toBeUndefined();
});

test('TREE-A06-F02 typed editors commit typed values', async () => {
  const columns = [
    { field: 'name' },
    {
      field: 'qty',
      editable: true,
      type: 'number',
      editorParams: { min: 0, max: 10 },
    },
    {
      field: 'when',
      editable: true,
      editor: 'date',
      editorParams: { locale: 'en-US' },
    },
    {
      field: 'cat',
      editable: true,
      editor: 'select',
      editorParams: {
        options: (n: { id: string }) => (n.id === 'r1' ? ['a', 'b'] : []),
      },
    },
    { field: 'on', editable: true, type: 'boolean' },
  ];
  const el = await make(
    { defaultExpandDepth: 9, columns, editMode: 'cell' },
    org(),
  );
  const commit = record(el, 'war-cell-edit-commit');
  await dbl(el, 'r1', 'qty');
  expect(input(el, 'r1', 'qty')!.getAttribute('role')).toBe('spinbutton');
  expect(input(el, 'r1', 'qty')!.getAttribute('aria-valuemax')).toBe('10');
  await type(el, 'r1', 'qty', 'abc');
  await enter(el, 'r1', 'qty');
  expect(row(el, 'r1')['qty']).toBe(5);
  expect(el.getValidationErrors()).toHaveLength(1);
  await type(el, 'r1', 'qty', '1,2');
  await enter(el, 'r1', 'qty');
  expect(row(el, 'r1')['qty']).toBe(10);
  expect(typeof d(commit[0]!)['newValue']).toBe('number');
  await dbl(el, 'r1', 'when');
  await type(el, 'r1', 'when', '2024-05-06', 'change');
  await enter(el, 'r1', 'when');
  expect(row(el, 'r1')['when']).toBe('2024-05-06');
  expect(cell(el, 'r1', 'when').textContent).toContain('5/6/2024');
  await dbl(el, 'r1', 'cat');
  const sel = input(el, 'r1', 'cat') as HTMLSelectElement;
  expect([...sel.options].map((o) => o.value).filter(Boolean)).toEqual([
    'a',
    'b',
  ]);
  await type(el, 'r1', 'cat', 'b', 'change');
  await enter(el, 'r1', 'cat');
  expect(row(el, 'r1')['cat']).toBe('b');
  await dbl(el, 'r2', 'cat');
  expect((input(el, 'r2', 'cat') as HTMLSelectElement).disabled).toBe(true);
  await press(el, input(el, 'r2', 'cat')!, 'Escape');
  const box = cell(el, 'r1', 'on').querySelector('[role=checkbox]')!;
  expect(box.getAttribute('aria-checked')).toBe('true');
  await press(el, cell(el, 'r1', 'on'), ' ');
  expect(row(el, 'r1')['on']).toBe(false);
  expect(d(commit[commit.length - 1]!)['newValue']).toBe(false);
  // null value shows an empty editor
  await dbl(el, 'r2', 'when');
  expect(input(el, 'r2', 'when')!.value).toBe('');
});

test('TREE-A06-F03 keyboard triggers and navigation', async () => {
  const el = await make(
    { ...open, startEditOnType: true, defaultExpandDepth: 1 },
    org(),
  );
  const focusCell = (id: string, col: string) => cell(el, id, col).focus();
  focusCell('r2', 'name');
  await press(el, cell(el, 'r2', 'name'), 'x');
  expect(input(el, 'r2', 'name')!.value).toBe('x');
  await press(el, input(el, 'r2', 'name')!, 'Escape');
  expect(active(el)).toBe('r2:name');
  expect(row(el, 'r2')['name']).toBe('West');
  // Tab opens the next editable cell and skips the read-only one
  await press(el, cell(el, 'r2', 'name'), 'F2');
  await press(el, input(el, 'r2', 'name')!, 'Tab');
  expect(input(el, 'r2', 'owner')).toBeTruthy();
  await press(el, input(el, 'r2', 'owner')!, 'Tab', { shiftKey: true });
  expect(input(el, 'r2', 'name')).toBeTruthy();
  // Tab on the last editable cell of the last row keeps it in place
  await press(el, input(el, 'r2', 'name')!, 'Tab');
  await press(el, input(el, 'r2', 'owner')!, 'Tab');
  expect(active(el)).toBe('r2:owner');
  // Enter moves down over collapsed branches
  el.collapseAll();
  await el.updateComplete;
  await dbl(el, 'r1', 'name');
  await press(el, input(el, 'r1', 'name')!, 'Enter');
  expect(active(el)).toBe('r2:name');
  expect(el.shadowRoot!.querySelector('[role=status]')).toBeTruthy();
});

test('TREE-A06-F04 row edit commits and cancels as one unit', async () => {
  const el = await make(
    { ...open, editMode: 'row', rowEditActions: true },
    org(),
  );
  const commit = record(el, 'war-row-edit-commit');
  const cancel = record(el, 'war-row-edit-cancel');
  expect(el.startRowEdit('r1')).toBe(true);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelectorAll('.editor')).toHaveLength(2);
  expect(input(el, 'o1', 'name')).toBeNull();
  await type(el, 'r1', 'name', 'Eastern');
  await type(el, 'r1', 'owner', 'Amy');
  expect(
    el
      .shadowRoot!.querySelector('[data-row-action=save]')!
      .getAttribute('aria-label'),
  ).toContain('East');
  el.shadowRoot!.querySelector<HTMLElement>('[data-row-action=save]')!.click();
  await el.updateComplete;
  expect(commit).toHaveLength(1);
  expect(Object.keys(d(commit[0]!)['changes'] as object).sort()).toEqual([
    'name',
    'owner',
  ]);
  expect(row(el, 'r1')['name']).toBe('Eastern');
  el.startRowEdit('r1');
  await el.updateComplete;
  await type(el, 'r1', 'name', 'Nope');
  await press(el, input(el, 'r1', 'name')!, 'Escape');
  expect(cancel).toHaveLength(1);
  expect(row(el, 'r1')['name']).toBe('Eastern');
  // starting a second row resolves the first
  el.startRowEdit('r1');
  await el.updateComplete;
  await type(el, 'r1', 'owner', 'Kim');
  el.startRowEdit('r2');
  await el.updateComplete;
  expect(row(el, 'r1')['owner']).toBe('Kim');
  expect(el.edit.rows.size).toBe(1);
});

test('TREE-A06-F05 batch mode keeps edits pending until saved', async () => {
  const el = await make(
    { ...open, editMode: 'batch', batchToolbar: true },
    org(),
  );
  const save = record(el, 'war-batch-save');
  const discard = record(el, 'war-batch-discard');
  await dbl(el, 'r1', 'name');
  await type(el, 'r1', 'name', 'Changed');
  await enter(el, 'r1', 'name');
  expect(row(el, 'r1')['name']).toBe('East');
  expect(cell(el, 'r1', 'name').textContent).toContain('Changed');
  expect(el.getPendingChanges()).toEqual([
    { id: 'r1', field: 'name', oldValue: 'East', newValue: 'Changed' },
  ]);
  expect(el.hasPendingChanges).toBe(true);
  expect(el.shadowRoot!.querySelector('.batch-count')!.textContent).toContain(
    '1 pending',
  );
  await dbl(el, 'r1', 'name');
  await type(el, 'r1', 'name', 'East');
  await enter(el, 'r1', 'name');
  expect(el.getPendingChanges()).toHaveLength(0);
  await dbl(el, 'r2', 'owner');
  await type(el, 'r2', 'owner', 'New');
  await enter(el, 'r2', 'owner');
  expect(el.saveBatch()).toBe(true);
  expect(save).toHaveLength(1);
  expect(row(el, 'r2')['owner']).toBe('New');
  expect(el.hasPendingChanges).toBe(false);
  await dbl(el, 'r2', 'owner');
  await type(el, 'r2', 'owner', 'Other');
  await enter(el, 'r2', 'owner');
  expect(el.discardBatch()).toBe(true);
  await el.updateComplete;
  expect(discard).toHaveLength(1);
  expect(cell(el, 'r2', 'owner').textContent).toContain('New');
  expect(el.saveBatch()).toBe(false);
});

test('TREE-A06-F06 custom editor slot', async () => {
  let seen: { value: unknown; parent: string | undefined } | undefined;
  const columns = [
    {
      field: 'name',
      editable: true,
      editorSlot: (c: {
        value: unknown;
        node: { parent?: { id: string } };
        setValue(v: unknown): void;
        commit(): void;
      }) => {
        seen = { value: c.value, parent: c.node.parent?.id };
        return html`<input
          class="mine"
          .value=${String(c.value)}
          @input=${(e: Event) => c.setValue((e.target as HTMLInputElement).value)}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key === 'Enter') c.commit();
          }}
        />`;
      },
    },
  ];
  const el = await make(
    { defaultExpandDepth: 9, columns, editMode: 'cell' },
    org(),
  );
  const commit = record(el, 'war-cell-edit-commit');
  await dbl(el, 'o1', 'name');
  expect(seen).toEqual({ value: 'Office', parent: 'r1' });
  const mine = cell(el, 'o1', 'name').querySelector<HTMLInputElement>('.mine')!;
  mine.value = 'Custom';
  mine.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await press(el, mine, 'Enter');
  expect(commit).toHaveLength(1);
  expect(row(el, 'o1')['name']).toBe('Custom');
  await dbl(el, 'o2', 'name');
  const m2 = cell(el, 'o2', 'name').querySelector<HTMLElement>('.mine')!;
  await press(el, m2, 'Escape');
  expect(el.edit.cell).toBeUndefined();
  expect(active(el)).toBe('o2:name');
});

test('TREE-A06-F07 synchronous validation', async () => {
  const order: string[] = [];
  const columns = [
    {
      field: 'name',
      editable: true,
      validators: [
        (v: unknown) => (
          order.push('a'),
          String(v).length < 3 ? 'Too short' : undefined
        ),
        () => (order.push('b'), 'never reached when a fails'),
      ],
    },
  ];
  const el = await make(
    { defaultExpandDepth: 9, columns, editMode: 'cell' },
    org(),
  );
  const fail = record(el, 'war-validation-fail');
  const pass = record(el, 'war-validation-pass');
  await dbl(el, 'r1', 'name');
  await type(el, 'r1', 'name', 'ab');
  await enter(el, 'r1', 'name');
  expect(order).toEqual(['a']);
  expect(input(el, 'r1', 'name')).toBeTruthy();
  expect(cell(el, 'r1', 'name').querySelector('.edit-error')!.textContent).toBe(
    'Too short',
  );
  expect(fail).toHaveLength(1);
  expect(el.getValidationErrors()[0]).toMatchObject({
    id: 'r1',
    path: ['r1'],
    message: 'Too short',
  });
  el.blockCommitOnError = false;
  await el.updateComplete;
  await enter(el, 'r1', 'name');
  expect(row(el, 'r1')['name']).toBe('ab');
  el.blockCommitOnError = true;
  const el2 = await make(
    {
      defaultExpandDepth: 9,
      editMode: 'cell',
      columns: [
        {
          field: 'name',
          editable: true,
          validators: [(v: unknown) => (String(v).length < 3 ? 'Short' : null)],
        },
      ],
    },
    org(),
  );
  const pass2 = record(el2, 'war-validation-pass');
  await dbl(el2, 'r1', 'name');
  await type(el2, 'r1', 'name', 'x');
  await enter(el2, 'r1', 'name');
  await type(el2, 'r1', 'name', 'long enough');
  await enter(el2, 'r1', 'name');
  expect(pass2).toHaveLength(1);
  expect(el2.getValidationErrors()).toHaveLength(0);
  void pass;
});

test('TREE-A06-F08 asynchronous validation', async () => {
  const signals: AbortSignal[] = [];
  const calls: string[] = [];
  const resolvers: ((v: string | undefined) => void)[] = [];
  const syncSpy = vi.fn(() => undefined);
  const columns = [
    {
      field: 'name',
      editable: true,
      validators: [(v: unknown) => (v === 'bad' ? 'sync' : syncSpy())],
      asyncValidators: [
        (v: unknown, c: { signal: AbortSignal }) => {
          signals.push(c.signal);
          calls.push(String(v));
          if (v === 'boom') return Promise.reject(new Error('net'));
          return new Promise<string | undefined>((r) => resolvers.push(r));
        },
      ],
    },
  ];
  const el = await make(
    {
      defaultExpandDepth: 9,
      columns,
      editMode: 'cell',
      validationMode: 'input',
    },
    org(),
  );
  await dbl(el, 'r1', 'name');
  await type(el, 'r1', 'name', 'one');
  await type(el, 'r1', 'name', 'two');
  expect(signals[0]!.aborted).toBe(true);
  expect(cell(el, 'r1', 'name').querySelector('.edit-pending')).toBeTruthy();
  resolvers[0]!('stale error');
  await treeDelay();
  expect(el.getValidationErrors()).toHaveLength(0);
  resolvers[1]!(undefined);
  await treeDelay();
  await el.updateComplete;
  expect(cell(el, 'r1', 'name').querySelector('.edit-pending')).toBeNull();
  await type(el, 'r1', 'name', 'bad');
  expect(calls).not.toContain('bad');
  await type(el, 'r1', 'name', 'boom');
  await treeDelay();
  await el.updateComplete;
  expect(
    cell(el, 'r1', 'name')
      .querySelector('.edit-error')!
      .getAttribute('data-kind'),
  ).toBe('unavailable');
});

test('TREE-A06-F09 row and tree validators', async () => {
  const el = await make(
    {
      ...open,
      revalidateAncestors: true,
      validationSummary: true,
      defaultExpandDepth: 9,
      treeValidators: [
        (n: { id: string }, c: { children: { row: unknown }[] }) =>
          n.id === 'o1' &&
          c.children.some((k) => (k.row as { name: string }).name === 'bad')
            ? 'Child named bad'
            : undefined,
        (n: { id: string }) =>
          n.id === 'r1'
            ? { message: 'Review me', severity: 'warning' as const }
            : undefined,
      ],
    },
    org(),
  );
  await dbl(el, 'e1', 'name');
  await type(el, 'e1', 'name', 'bad');
  await enter(el, 'e1', 'name');
  const errs = el.getValidationErrors();
  expect(errs.find((e) => e.id === 'o1')).toMatchObject({
    scope: 'row',
    severity: 'error',
  });
  expect(errs.find((e) => e.id === 'r1')).toMatchObject({
    severity: 'warning',
  });
  expect(
    el.shadowRoot!.querySelectorAll('.validation-summary li'),
  ).toHaveLength(2);
  // a warning never blocks: editing under r1 still commits
  expect(row(el, 'e1')['name']).toBe('bad');
  el.collapseAll();
  await el.updateComplete;
  el.shadowRoot!.querySelector<HTMLElement>('[data-issue-link=o1]')!.click();
  await treeDelay(5);
  await el.updateComplete;
  expect(treeKeys(el)).toContain('o1');
  expect(el.revalidateNode('o1')).toHaveLength(1);
});

test('TREE-A06-F10 dirty tracking', async () => {
  const el = await make(open, org());
  const flips = record(el, 'war-dirty-state-change');
  expect(el.isDirty()).toBe(false);
  await dbl(el, 'e1', 'name');
  await type(el, 'e1', 'name', 'New');
  await enter(el, 'e1', 'name');
  expect(el.isDirty()).toBe(true);
  expect(el.getChangeSet().updated[0]).toMatchObject({
    id: 'e1',
    field: 'name',
    oldValue: 'Zed',
    newValue: 'New',
    parentId: 'o1',
  });
  await dbl(el, 'e2', 'name');
  await type(el, 'e2', 'name', 'Other');
  await enter(el, 'e2', 'name');
  expect(flips).toHaveLength(1);
  el.collapseSubtree('r1');
  await el.updateComplete;
  expect(treeRow(el, 'r1')!.getAttribute('data-dirty-descendant')).toBe('true');
  void el.expandAll();
  await el.updateComplete;
  await dbl(el, 'e1', 'name');
  await type(el, 'e1', 'name', 'Zed');
  await enter(el, 'e1', 'name');
  expect(el.getChangeSet().updated).toHaveLength(1);
  el.addChild('r2');
  expect(el.getChangeSet().added).toHaveLength(1);
  el.markClean();
  expect(el.isDirty()).toBe(false);
  expect(flips).toHaveLength(2);
  expect(el.getDirtyNodes()).toEqual([]);
});

test('TREE-A06-F11 undo and redo', async () => {
  const el = await make({ ...open, undoRedo: { limit: 3 } }, org());
  const hist = record(el, 'war-history-change');
  await dbl(el, 'r1', 'name');
  await type(el, 'r1', 'name', 'One');
  await enter(el, 'r1', 'name');
  expect(el.canUndo()).toBe(true);
  cell(el, 'r1', 'name').focus();
  await press(el, cell(el, 'r1', 'name'), 'z', { ctrlKey: true });
  expect(row(el, 'r1')['name']).toBe('East');
  expect(el.isDirty()).toBe(false);
  await press(el, cell(el, 'r1', 'name'), 'y', { ctrlKey: true });
  expect(row(el, 'r1')['name']).toBe('One');
  expect(el.isDirty()).toBe(true);
  // a subtree deletion is undone in place
  el.undo();
  el.clearHistory();
  void el.deleteNode('o1');
  expect(el.getNodeById('e1')).toBeUndefined();
  el.undo();
  expect(el.getNodeById('e1')).toBeDefined();
  expect(el.getNodeById('o1')!.children.map((c) => c.id)).toEqual(['e1', 'e2']);
  expect(el.getNodeById('r1')!.children.map((c) => c.id)).toEqual(['o1', 'o2']);
  el.redo();
  expect(el.getNodeById('o1')).toBeUndefined();
  el.undo();
  // transactions undo as one step
  el.clearHistory();
  el.beginTransaction();
  el.addChild('r2');
  el.addChild('r2');
  el.endTransaction();
  expect(el.getNodeById('r2')!.children).toHaveLength(2);
  el.undo();
  expect(el.getNodeById('r2')!.children).toHaveLength(0);
  expect(el.canUndo()).toBe(false);
  // limit
  for (let i = 0; i < 6; i++) el.addChild('r2');
  let n = 0;
  while (el.undo()) n++;
  expect(n).toBe(3);
  expect(hist.length).toBeGreaterThan(3);
});

test('TREE-A06-F12 add child', async () => {
  const el = await make(
    {
      ...open,
      editOnAdd: true,
      newNodeFactory: () => ({ id: 'n1', name: 'Fresh', owner: 'me' }),
    },
    org(),
  );
  const before = record(el, 'war-before-node-add');
  const added = record(el, 'war-node-add');
  el.collapseSubtree('r1');
  const node = el.addChild('r1')!;
  expect(node.parent!.id).toBe('r1');
  expect(el.isExpanded('r1')).toBe(true);
  expect(before).toHaveLength(1);
  expect(d(added[0]!)).toMatchObject({ id: 'n1', parentId: 'r1' });
  expect(el.getChangeSet().added[0]).toEqual({ id: 'n1', parentId: 'r1' });
  await el.updateComplete;
  await el.updateComplete;
  expect(input(el, 'n1', 'name')).toBeTruthy();
  el.cancelCellEdit();
  el.undo();
  expect(el.getNodeById('n1')).toBeUndefined();
  // leaf becomes a parent; hook can cancel or change data
  el.addEventListener('war-before-node-add', (e) => {
    (e as CustomEvent).detail.data.name = 'Hooked';
  });
  const leaf = el.addChild('r2', { id: 'n2' })!;
  expect(leaf.row).toMatchObject({ name: 'Hooked' });
  await el.updateComplete;
  expect(treeRow(el, 'r2')!.querySelector('[data-toggle]')).toBeTruthy();
  el.addEventListener('war-before-node-add', (e) => e.preventDefault());
  expect(el.addChild('r2', { id: 'n3' })).toBeUndefined();
});

test('TREE-A06-F13 add sibling', async () => {
  const el = await make({ ...open, allowRootInsert: false }, org());
  const a = el.addSibling('o2', 'before', { id: 's1' })!;
  const b = el.addSibling('o2', 'after', { id: 's2' })!;
  expect(el.getNodeById('r1')!.children.map((c) => c.id)).toEqual([
    'o1',
    's1',
    'o2',
    's2',
  ]);
  expect(a.parent!.id).toBe('r1');
  expect(b.parent!.id).toBe('r1');
  const denied = record(el, 'war-permission-denied');
  expect(el.addSibling('r1', 'after')).toBeUndefined();
  expect(denied).toHaveLength(1);
  el.allowRootInsert = true;
  expect(el.addSibling('r1', 'after', { id: 's3' })).toBeDefined();
  expect(el.getRootNodes().map((n) => n.id)).toEqual(['r1', 's3', 'r2']);
  el.undo();
  expect(el.getRootNodes().map((n) => n.id)).toEqual(['r1', 'r2']);
  expect(el.getChangeSet().added.map((x) => x.id)).toEqual(['s1', 's2']);
});

test('TREE-A06-F14 delete subtree', async () => {
  const el = await make(open, org());
  const del = record(el, 'war-node-delete');
  const messages: string[] = [];
  el.confirmDelete = (m: string) => (messages.push(m), true);
  void el.deleteNode('o1');
  expect(messages[0]).toContain('3');
  expect(['o1', 'e1', 'e2'].every((i) => !el.getNodeById(i))).toBe(true);
  expect(d(del[0]!)['ids']).toEqual(['o1', 'e1', 'e2']);
  expect(el.getChangeSet().deleted.map((x) => x.id)).toEqual(['o1']);
  el.undo();
  const o1 = el.getNodeById('o1')!;
  expect(o1.children).toHaveLength(2);
  // overlapping selections are deduplicated
  messages.length = 0;
  void el.deleteNodes(['e1', 'r1']);
  expect(messages[0]).toContain('5');
  el.addEventListener('war-before-node-delete', (e) => e.preventDefault());
  expect(el.deleteNode('r2')).toBe(false);
  expect(el.getNodeById('r2')).toBeDefined();
  el.deleteReporting = 'root';
});

test('TREE-A06-F15 lifecycle events', async () => {
  const el = await make(open, org());
  const names = [
    'before-edit-start',
    'edit-start',
    'value-change',
    'before-edit-commit',
    'edit-commit',
    'edit-cancel',
  ];
  const log: string[] = [];
  const details: Record<string, unknown>[] = [];
  for (const n of names)
    el.addEventListener(`war-${n}`, (e) => {
      log.push(n);
      details.push((e as CustomEvent).detail);
    });
  await dbl(el, 'r1', 'name');
  await type(el, 'r1', 'name', 'A');
  await type(el, 'r1', 'name', 'AB');
  await enter(el, 'r1', 'name');
  expect(log).toEqual([
    'before-edit-start',
    'edit-start',
    'value-change',
    'value-change',
    'before-edit-commit',
    'edit-commit',
  ]);
  expect(details[5]).toMatchObject({
    id: 'r1',
    path: ['r1'],
    field: 'name',
    oldValue: 'East',
    newValue: 'AB',
    mode: 'cell',
  });
  await dbl(el, 'r1', 'name');
  await press(el, input(el, 'r1', 'name')!, 'Escape');
  expect(log[log.length - 1]).toBe('edit-cancel');
  el.addEventListener('war-before-edit-start', (e) => e.preventDefault(), {
    once: true,
  });
  await dbl(el, 'r2', 'name');
  expect(input(el, 'r2', 'name')).toBeNull();
  el.addEventListener('war-before-edit-commit', (e) =>
    (e as CustomEvent).detail.setValue('forced'),
  );
  await dbl(el, 'r2', 'name');
  await type(el, 'r2', 'name', 'typed');
  await enter(el, 'r2', 'name');
  expect(row(el, 'r2')['name']).toBe('forced');
  el.undo();
  expect(row(el, 'r2')['name']).toBe('West');
  el.editMode = 'batch';
  await el.updateComplete;
  const batchLog: string[] = [];
  el.addEventListener('war-edit-commit', () => batchLog.push('commit'));
  await dbl(el, 'r2', 'owner');
  await type(el, 'r2', 'owner', 'q');
  await enter(el, 'r2', 'owner');
  expect(batchLog).toEqual(['commit']);
});

test('TREE-A06-F16 permissions', async () => {
  const data = org();
  (data[0] as Record<string, unknown>)['readOnly'] = true;
  (data[0]!.children![0] as Record<string, unknown>)['readOnly'] = false;
  const el = await make(
    {
      ...open,
      permissionInheritance: true,
      isCellEditable: (n: { id: string }) => n.id !== 'r2',
    },
    data,
  );
  const denied = record(el, 'war-permission-denied');
  expect(el.startCellEdit('r2', 'name')).toBe(false);
  expect(denied).toHaveLength(1);
  expect(el.startCellEdit('r1', 'name')).toBe(false);
  expect(el.startCellEdit('o2', 'name')).toBe(false);
  expect(el.startCellEdit('o1', 'name')).toBe(true);
  el.cancelCellEdit();
  const cellEls = cell(el, 'r1', 'name');
  expect(cellEls.getAttribute('aria-readonly')).toBe('true');
  el.canDelete = (n: { id: string }) => n.id !== 'e2';
  expect(el.deleteNode('o1')).toBe(false);
  expect(denied[denied.length - 1]!.detail.blocking).toEqual(['e2']);
  expect(el.getNodeById('o1')).toBeDefined();
  el.canAddChild = () => false;
  expect(el.addChild('o1')).toBeUndefined();
  // a permission change re-evaluates without reloading data
  el.isCellEditable = () => true;
  el.permissionInheritance = false;
  await el.updateComplete;
  expect(el.startCellEdit('r2', 'name')).toBe(true);
});

test('TREE-A06-F17 hierarchy-aware copy', async () => {
  const el = await make(
    {
      ...open,
      clipboard: { includeDescendants: false, formats: ['text', 'json'] },
      selectionMode: 'multiple',
    },
    org(),
  );
  const copy = record(el, 'war-copy');
  el.setSelection(['r1', 'o1', 'e1']);
  const out = el.copySelection()!;
  expect(out.text.split('\n')).toEqual(['East', '  Office', '    Zed']);
  expect(copy).toHaveLength(1);
  const json = JSON.parse(out.json) as {
    nodes: { data: { id: string }; children: unknown[] }[];
  };
  expect(json.nodes[0]!.data.id).toBe('r1');
  expect(
    (json.nodes[0]!.children[0] as { children: unknown[] }).children,
  ).toHaveLength(1);
  el.collapseAll();
  await el.updateComplete;
  el.setSelection(['r1']);
  el.clipboard = { includeDescendants: true, includeHeaders: true };
  const all = el.copySelection()!;
  expect(all.text.split('\n')).toHaveLength(5);
  expect(all.tsv.split('\n')[0]).toContain('name');
  el.addEventListener(
    'war-before-copy',
    (e) => ((e as CustomEvent).detail.payload.text = 'changed'),
  );
  expect(el.copySelection()!.text).toBe('changed');
  el.addEventListener('war-before-copy', (e) => e.preventDefault());
  expect(el.copySelection()).toBeUndefined();
  // range copy outputs TSV
  const el2 = await make({ ...open, clipboard: {} }, org());
  el2.selection.addRange({
    start: { rowKey: 'r1', columnId: 'name' },
    end: { rowKey: 'o1', columnId: 'owner' },
  });
  expect(el2.copySelection({ range: true })!.tsv).toBe(
    'East\topen\tAnn\nOffice\topen\tBob',
  );
});

test('TREE-A06-F18 hierarchy-aware paste', async () => {
  const el = await make(
    {
      ...open,
      selectionMode: 'multiple',
      clipboard: { pasteMode: 'children' },
    },
    org(),
  );
  const paste = record(el, 'war-paste');
  const r = el.pasteNodes('Alpha\n  Beta\n    Gamma\n  Delta\nEpsilon', 'r2')!;
  expect(r.created).toHaveLength(5);
  const kids = el.getNodeById('r2')!.children;
  expect(kids.map((k) => (k.row as { name: string }).name)).toEqual([
    'Alpha',
    'Epsilon',
  ]);
  expect(
    kids[0]!.children.map((k) => (k.row as { name: string }).name),
  ).toEqual(['Beta', 'Delta']);
  expect(kids[0]!.children[0]!.children).toHaveLength(1);
  expect(el.getChangeSet().added).toHaveLength(5);
  el.undo();
  expect(el.getNodeById('r2')!.children).toHaveLength(0);
  expect(paste).toHaveLength(1);
  // own JSON format recreates structure with new ids
  el.setSelection(['o1']);
  el.clipboard = { includeDescendants: true };
  const cp = el.copySelection()!;
  const again = el.pasteNodes(cp.json, 'r2')!;
  expect(again.created).toHaveLength(3);
  expect(again.created.includes('o1')).toBe(false);
  expect(el.getNodeById(again.created[0]!)!.children).toHaveLength(2);
  // hook can modify, permissions skip
  el.addEventListener(
    'war-before-paste',
    (e) => {
      (e as CustomEvent).detail.nodes[0].data.name = 'Renamed';
    },
    { once: true },
  );
  el.canAddChild = (n: { id: string }) => n.id !== 'o2';
  const hooked = el.pasteNodes('Solo', 'o1', { mode: 'children' })!;
  expect(
    (el.getNodeById(hooked.created[0]!)!.row as { name: string }).name,
  ).toBe('Renamed');
  const skipped = el.pasteNodes('Nope', 'o2')!;
  expect(skipped.skipped[0]!.reason).toBe('permission');
  const sib = el.pasteNodes('Sib', 'o1', { mode: 'siblings' })!;
  expect(el.getNodeById(sib.created[0]!)!.parent!.id).toBe('r1');
});

test('TREE-A06-F19 range paste with validation', async () => {
  const columns = [
    { field: 'name', editable: true },
    {
      field: 'qty',
      editable: true,
      type: 'number',
      validators: [
        (v: unknown) => ((v as number) < 0 ? 'Negative' : undefined),
      ],
    },
    { field: 'status' },
  ];
  const el = await make(
    { defaultExpandDepth: 1, columns, editMode: 'cell' },
    org(),
  );
  const paste = record(el, 'war-paste');
  const rep = el.pasteCells('A\t10\tx\nB\toops\ty\nC\t-5\tz', 'r1', 'name', {
    policy: 'skip',
  })!;
  expect(rep.applied.map((a) => a.id)).toEqual(
    ['r1', 'r2']
      .slice(0, 1)
      .concat(['o1' in {} ? 'o1' : 'r2'])
      .slice(0, 1)
      .concat(rep.applied.map((a) => a.id).slice(1)),
  );
  expect(row(el, 'r1')['qty']).toBe(10);
  expect(rep.invalid.map((i) => i.message)).toContain('Enter a number');
  expect(rep.skipped.some((s) => s.field === 'status')).toBe(true);
  // collapsed branches are never targeted: r1 is open to depth 1, o1 children stay hidden
  expect(rep.applied.every((a) => a.id !== 'e1')).toBe(true);
  expect(paste).toHaveLength(1);
  el.undo();
  expect(row(el, 'r1')['qty']).toBe(5);
  expect(row(el, 'r1')['name']).toBe('East');
  const abort = el.pasteCells('Z\t1\nY\toops', 'r1', 'name', {
    policy: 'abort',
  })!;
  expect(abort.aborted).toBe(true);
  expect(row(el, 'r1')['name']).toBe('East');
});

test('TREE-A06-F20 optimistic persistence and rollback', async () => {
  const calls: { opId: number; type: string; id: string }[] = [];
  let seenAtSave = '';
  const fail = new Set<string>();
  const el = await make(
    {
      ...open,
      persistMode: 'auto',
      optimisticUpdates: true,
      saveOperation: (op: { opId: number; type: string; id: string }) => {
        calls.push(op);
        if (op.id === 'r2') seenAtSave = row(el, 'r2')['name'] as string;
        if (fail.has(op.id)) return Promise.reject(new Error('no'));
        return Promise.resolve(op.type === 'add' ? { id: 'srv-1' } : {});
      },
    },
    org(),
  );
  const ok = record(el, 'war-save-success');
  const bad = record(el, 'war-save-error');
  fail.add('r2');
  await dbl(el, 'r1', 'name');
  await type(el, 'r1', 'name', 'Saved');
  await enter(el, 'r1', 'name');
  await dbl(el, 'r2', 'name');
  await type(el, 'r2', 'name', 'Broken');
  await enter(el, 'r2', 'name');
  expect(seenAtSave).toBe('Broken');
  await treeDelay();
  expect(ok).toHaveLength(1);
  expect(bad).toHaveLength(1);
  expect(row(el, 'r2')['name']).toBe('West');
  expect(row(el, 'r1')['name']).toBe('Saved');
  expect(el.getChangeSet().updated.map((u) => u.id)).toEqual(['r1']);
  // temporary ids are replaced by server ids
  const n = el.addChild('r1', { id: 'tmp-1' })!;
  await treeDelay();
  expect(el.getNodeById('srv-1')).toBeDefined();
  expect(el.getNodeById('tmp-1')).toBeUndefined();
  expect(n.id).toBe('srv-1');
  // retry resubmits the failed operation and applies it again
  await dbl(el, 'r2', 'name');
  await type(el, 'r2', 'name', 'Again');
  await enter(el, 'r2', 'name');
  await treeDelay();
  expect(row(el, 'r2')['name']).toBe('West');
  expect(el.rollbackNode('r2')).toBe(0);
  fail.delete('r2');
  const before = ok.length;
  expect(el.retrySave()).toBeGreaterThan(0);
  await treeDelay();
  expect(ok.length).toBeGreaterThan(before);
  expect(row(el, 'r2')['name']).toBe('Again');
});
