import {
  createEditStore,
  createGrid,
  matchesEditTrigger,
  nextEditCell,
  type EditChange,
  type EditParse,
  type EditStore,
  type EditStoreOptions,
  type EditTrigger,
  type GridApi,
} from '@warlockcode/warui-core';
import { mountGridDemo, type GridDemoOptions } from './index.js';
import { createPeople, type Person } from './people.js';

export type EditRow = Omit<Person, 'id'> & {
  id: string;
  [field: string]: unknown;
};

export interface EditField {
  readonly field: string;
  readonly header: string;
  readonly width?: number;
  readonly editor?: EditorKind | ((row: EditRow) => EditorKind);
  readonly format?: (value: unknown, row: EditRow) => string;
}

export interface EditorHandle {
  readonly element: HTMLElement;
  read(): EditParse;
  focus(): void;
}

export type EditorKind = (context: {
  doc: Document;
  value: unknown;
  row: EditRow;
  label: string;
  /** Commit the current value now. */
  commit(): void;
}) => EditorHandle;

/** A labelled input editor; `parse` turns its text into the stored value. */
export const inputEditor =
  (
    attributes: Record<string, string> = {},
    parse: (text: string, row: EditRow) => EditParse = (text) => ({
      ok: true,
      value: text,
    }),
    show: (value: unknown) => string = (value) => String(value ?? ''),
  ): EditorKind =>
  ({ doc, value, row, label }) => {
    const input = doc.createElement('input');
    for (const [name, text] of Object.entries(attributes))
      input.setAttribute(name, text);
    input.value = show(value);
    input.setAttribute('aria-label', label);
    return {
      element: input,
      read: () => parse(input.value, row),
      focus: () => input.focus(),
    };
  };

/** Checkbox, radio or multi-select list of options. */
export const choiceEditor =
  (
    options: readonly string[],
    settings: { multiple?: boolean; max?: number } = {},
  ): EditorKind =>
  ({ doc, value, label, commit }) => {
    const group = doc.createElement('div');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    const chosen = Array.isArray(value)
      ? [...(value as string[])]
      : [String(value ?? '')];
    const boxes = options.map((option) => {
      const wrap = doc.createElement('label');
      const box = doc.createElement('input');
      box.type = settings.multiple ? 'checkbox' : 'radio';
      box.name = label;
      box.value = option;
      box.checked = chosen.includes(option);
      wrap.append(box, ` ${option}`);
      group.append(wrap, doc.createElement('br'));
      return box;
    });
    const order = chosen.filter((item) => options.includes(item));
    const limit = () => {
      for (const box of boxes)
        box.disabled =
          !!settings.max && !box.checked && order.length >= settings.max;
    };
    group.addEventListener('change', (event) => {
      const box = event.target as HTMLInputElement;
      if (!settings.multiple) return commit();
      if (box.checked) order.push(box.value);
      else order.splice(order.indexOf(box.value), 1);
      limit();
    });
    limit();
    return {
      element: group,
      read: () => ({
        ok: true,
        value: settings.multiple
          ? [...order]
          : (boxes.find((b) => b.checked)?.value ?? value),
      }),
      focus: () => (boxes.find((b) => b.checked) ?? boxes[0])?.focus(),
    };
  };

const defaultFields: readonly EditField[] = [
  { field: 'name', header: 'Name', width: 180 },
  { field: 'company', header: 'Company', width: 170 },
  {
    field: 'age',
    header: 'Age',
    width: 90,
    editor: inputEditor({ type: 'number' }, (t) => ({
      ok: true,
      value: Number(t),
    })),
  },
  { field: 'gender', header: 'Gender', width: 110 },
  { field: 'email', header: 'Email', width: 260 },
];

export const editRows = (count = 60): EditRow[] =>
  createPeople(count).map((p) => ({ ...p, id: String(p.id) }));

export interface EditDemoOptions {
  readonly rows?: readonly EditRow[];
  readonly fields?: readonly EditField[];
  readonly store?: Omit<EditStoreOptions<EditRow>, 'rows' | 'onChange'>;
  readonly triggers?: () => readonly EditTrigger[];
  readonly enter?: () => 'down' | 'right' | 'none';
  readonly keepEditing?: () => boolean;
  readonly cellClass?: (
    row: EditRow,
    field: string,
    store: EditStore<EditRow>,
  ) => string | undefined;
  readonly view?: Partial<GridDemoOptions<EditRow>>;
  /** Replaces the default store write. Return an error message to keep the editor open. */
  readonly commit?: (
    id: string,
    field: string,
    value: unknown,
  ) => string | undefined;
}

/** A real grid over `createEditStore`, with popup editors anchored to the cell. */
export function mountEditDemo(
  target: HTMLElement,
  options: EditDemoOptions = {},
) {
  const doc = target.ownerDocument;
  const fields = options.fields ?? defaultFields;
  let redraw = () => {};
  const store = createEditStore<EditRow>({
    ...options.store,
    rows: options.rows ?? editRows(),
    onChange: () => redraw(),
  });
  const build = (): GridApi<EditRow> =>
    createGrid<EditRow>({
      batching: 'sync',
      rows: store.rows().map((row) => ({ ...row })),
      getRowId: (row) => row.id,
      columns: fields.map((f) => ({
        id: f.field,
        header: f.header,
        width: f.width ?? 150,
        valueGetter: (row: EditRow) => row[f.field],
        ...(f.format
          ? { valueFormatter: (v: unknown, row: EditRow) => f.format!(v, row) }
          : {}),
      })),
    });
  const demo = mountGridDemo<EditRow>(target, {
    label: 'People',
    selection: 'none',
    editable: [],
    height: 320,
    grid: build(),
    cellClass: (row, columnId) =>
      [
        store.isDirty(row.id, columnId) ? 'is-dirty' : '',
        store.isDeleted(row.id) ? 'is-deleted' : '',
        options.cellClass?.(row, columnId, store) ?? '',
      ].join(' '),
    ...options.view,
  });
  const gridEl = demo.view.gridElement;
  const log = demo.log('Edit event log', 'Events');
  redraw = () => {
    const top = gridEl.scrollTop;
    demo.grid.dispose();
    demo.setGrid(build());
    gridEl.scrollTop = top;
  };

  let open:
    | {
        id: string;
        field: string;
        box: HTMLElement;
        handle: EditorHandle;
        original: unknown;
      }
    | undefined;
  const hooks: ((
    event: 'open' | 'close',
    id: string,
    field: string,
  ) => void)[] = [];
  const cellOf = (id: string, field: string) =>
    gridEl.querySelector<HTMLElement>(
      `[role="row"][data-row-id="${id}"] [role="gridcell"][data-col="${fields.findIndex((f) => f.field === field)}"]`,
    );
  const close = (refocus = true) => {
    if (!open) return;
    const { id, field, box } = open;
    open = undefined;
    box.remove();
    for (const hook of hooks) hook('close', id, field);
    if (refocus) cellOf(id, field)?.focus();
  };
  const commit = (): boolean => {
    if (!open) return true;
    const { id, field, handle, box } = open;
    const parsed = handle.read();
    let error = parsed.ok ? undefined : parsed.error;
    if (parsed.ok) {
      if (options.commit) error = options.commit(id, field, parsed.value);
      else {
        const result = store.update(id, { [field]: parsed.value });
        error = result.error;
        for (const c of result.changes)
          log.add(
            `${c.field} row ${c.id}: ${String(c.oldValue)} → ${String(c.newValue)}`,
          );
      }
    }
    if (error) {
      box.querySelector('[role="alert"]')!.textContent = error;
      return false;
    }
    close();
    return true;
  };

  const start = (id: string, field: string, seed?: string): boolean => {
    close(false);
    const row = store.find(id);
    const spec = fields.find((f) => f.field === field);
    const cell = cellOf(id, field);
    if (!row || !spec || !cell || !store.editable(id, field)) return false;
    const label = `${spec.header}, row ${id}`;
    const kind = (spec.editor as EditorKind | undefined) ?? inputEditor();
    const handle = kind({
      doc,
      value: row[field],
      row,
      label,
      commit: () => void commit(),
    });
    const box = doc.createElement('div');
    box.className = 'wgd-editor';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', `Edit ${label}`);
    const alert = doc.createElement('div');
    alert.setAttribute('role', 'alert');
    box.append(handle.element, alert);
    const frame = demo.view.element.getBoundingClientRect();
    const at = cell.getBoundingClientRect();
    box.style.insetInlineStart = `${Math.max(0, Math.min(at.left - frame.left, frame.width - 240))}px`;
    box.style.insetBlockStart = `${Math.max(0, Math.min(at.top - frame.top, frame.height - 120))}px`;
    demo.view.element.append(box);
    open = { id, field, box, handle, original: row[field] };
    // Keep tall editors inside the grid frame.
    box.style.insetBlockStart = `${Math.max(0, Math.min(at.top - frame.top, frame.height - box.offsetHeight))}px`;
    handle.focus();
    const input = box.querySelector<HTMLInputElement>(
      'input[type="text"], input:not([type]), textarea',
    );
    if (seed !== undefined && input) input.value = seed;
    let composing = false;
    box.addEventListener('compositionstart', () => (composing = true));
    box.addEventListener('compositionend', () => (composing = false));
    box.addEventListener('keydown', (event) => {
      if (composing || event.isComposing) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      } else if (
        event.key === 'Tab' ||
        (event.key === 'Enter' &&
          !(event.target instanceof HTMLTextAreaElement && event.shiftKey))
      ) {
        event.preventDefault();
        const ids = demo.grid.getVisibleRows().map((r) => r.id);
        const next = nextEditCell(
          {
            row: ids.indexOf(id),
            col: fields.findIndex((f) => f.field === field),
          },
          event.key as 'Tab' | 'Enter',
          {
            rows: ids.length,
            cols: fields.length,
            backwards: event.shiftKey,
            enter: options.enter?.() ?? 'down',
            isEditable: (r, c) => store.editable(ids[r]!, fields[c]!.field),
          },
        );
        if (!commit() || !next) return;
        const cellAfter = cellOf(ids[next.row]!, fields[next.col]!.field);
        cellAfter?.focus();
        if (options.keepEditing?.())
          start(ids[next.row]!, fields[next.col]!.field);
      }
    });
    for (const hook of hooks) hook('open', id, field);
    return true;
  };

  const locate = (event: Event) => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      '[role="gridcell"]',
    );
    const id = cell?.closest<HTMLElement>('[data-row-id]')?.dataset.rowId;
    const field = cell && fields[Number(cell.dataset.col)]?.field;
    return id && field ? { id, field } : undefined;
  };
  const trigger = (event: Event) => {
    const at = locate(event);
    const key = event as KeyboardEvent;
    const triggers = options.triggers?.() ?? [
      'enter',
      'f2',
      'doubleClick',
      'typing',
    ];
    if (!at || !matchesEditTrigger(key, triggers)) return;
    if (
      !start(
        at.id,
        at.field,
        event.type === 'keydown' && key.key.length === 1 ? key.key : undefined,
      )
    )
      return;
    event.preventDefault();
    event.stopPropagation();
  };
  for (const type of ['click', 'dblclick', 'keydown'])
    gridEl.addEventListener(type, trigger, true);
  let active: { id: string; field: string } | undefined;
  gridEl.addEventListener(
    'focusin',
    (event) => (active = locate(event) ?? active),
  );

  return {
    demo,
    store,
    gridEl,
    log,
    fields,
    start,
    commit,
    close,
    cellOf,
    redraw: () => redraw(),
    editing: () => open,
    /** The last focused cell, or the first one. */
    active: () =>
      active ?? { id: store.rows()[0]!.id, field: fields[0]!.field },
    on(hook: (event: 'open' | 'close', id: string, field: string) => void) {
      hooks.push(hook);
    },
  };
}

export type EditDemo = ReturnType<typeof mountEditDemo>;
export type { EditChange };
