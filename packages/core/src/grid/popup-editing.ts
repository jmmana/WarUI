/**
 * Popup cell editing for `<war-grid>` over `createEditStore`: any editor per
 * column, validation messages in the popup, Tab and Enter navigation, dirty and
 * deleted markers.
 */
import { createGrid, type GridApi } from './create-grid.js';
import {
  createEditStore,
  matchesEditTrigger,
  nextEditCell,
  type EditChange,
  type EditParse,
  type EditStore,
  type EditStoreOptions,
  type EditTrigger,
} from './editor-kit.js';
import type { WarGridElement } from './element.js';

/** A row of the edit store: your fields plus a string id. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type EditRow = Record<string, any> & { id: string };

const text = (value: unknown): string =>
  value === undefined || value === null ? '' : (value as string).toString();

export interface EditField {
  readonly field: string;
  readonly header: string;
  readonly width?: number;
  readonly editor?: EditorKind;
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
  commit: () => void;
}) => EditorHandle;

/** A labelled input editor; `parse` turns its text into the stored value. */
export const createInputEditor =
  (
    attributes: Record<string, string> = {},
    parse: (text: string, row: EditRow) => EditParse = (text) => ({
      ok: true,
      value: text,
    }),
    show: (value: unknown) => string = (value) => text(value),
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
export const createChoiceEditor =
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
      : [text(value)];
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

export interface PopupEditingOptions {
  readonly rows: readonly EditRow[];
  readonly fields: readonly EditField[];
  readonly store?: Omit<EditStoreOptions<EditRow>, 'rows' | 'onChange'>;
  readonly triggers?: () => readonly EditTrigger[];
  readonly enter?: () => 'down' | 'right' | 'none';
  readonly keepEditing?: () => boolean;
  readonly cellClass?: (
    row: EditRow,
    field: string,
    store: EditStore<EditRow>,
  ) => string | undefined;
  /** Each change written to the store by an editor. */
  readonly onCommit?: (change: EditChange) => void;
  /** Replaces the default store write. Return an error message to keep the editor open. */
  readonly commit?: (
    id: string,
    field: string,
    value: unknown,
  ) => string | undefined;
}

/** The element must already be in the document. */
export function attachPopupEditing(
  element: WarGridElement<EditRow>,
  options: PopupEditingOptions,
) {
  const doc = element.ownerDocument;
  const fields = options.fields;
  let redraw = () => {};
  const store = createEditStore<EditRow>({
    ...options.store,
    rows: options.rows,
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
        valueGetter: (row: EditRow): unknown => row[f.field],
        ...(f.format
          ? { valueFormatter: (v: unknown, row: EditRow) => f.format!(v, row) }
          : {}),
      })),
    });
  element.viewOptions = {
    ...element.viewOptions,
    editable: [],
    cellClass: (row, columnId) =>
      [
        store.isDirty(row.id, columnId) ? 'is-dirty' : '',
        store.isDeleted(row.id) ? 'is-deleted' : '',
        options.cellClass?.(row, columnId, store) ?? '',
      ].join(' '),
  };
  let live = build();
  element.grid = live;
  const view = element.view!;
  const gridEl = view.gridElement;
  redraw = () => {
    const top = gridEl.scrollTop;
    const previous = live;
    live = build();
    element.grid = live;
    previous.dispose();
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
        for (const change of result.changes) options.onCommit?.(change);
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
    const kind = spec.editor ?? createInputEditor();
    const handle = kind({
      doc,
      value: row[field],
      row,
      label,
      commit: () => void commit(),
    });
    const box = doc.createElement('div');
    box.className = 'wg-popup-editor';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', `Edit ${label}`);
    const alert = doc.createElement('div');
    alert.setAttribute('role', 'alert');
    box.append(handle.element, alert);
    const frame = view.element.getBoundingClientRect();
    const at = cell.getBoundingClientRect();
    box.style.insetInlineStart = `${Math.max(0, Math.min(at.left - frame.left, frame.width - 240))}px`;
    box.style.insetBlockStart = `${Math.max(0, Math.min(at.top - frame.top, frame.height - 120))}px`;
    view.element.append(box);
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
        const ids = element.api!.getVisibleRows().map((r) => r.id);
        const next = nextEditCell(
          {
            row: ids.indexOf(id),
            col: fields.findIndex((f) => f.field === field),
          },
          event.key,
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
    store,
    gridElement: gridEl,
    fields,
    start,
    commit,
    close,
    cellOf,
    redraw: () => redraw(),
    /** Removes the listeners and any open editor. */
    destroy() {
      close(false);
      for (const type of ['click', 'dblclick', 'keydown'])
        gridEl.removeEventListener(type, trigger, true);
    },
    editing: () => open,
    /** The last focused cell, or the first one. */
    active: () =>
      active ?? { id: store.rows()[0]!.id, field: fields[0]!.field },
    on(hook: (event: 'open' | 'close', id: string, field: string) => void) {
      hooks.push(hook);
    },
  };
}

export type PopupEditing = ReturnType<typeof attachPopupEditing>;
