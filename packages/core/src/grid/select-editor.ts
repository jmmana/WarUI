import { GridConfigError, type GridApi } from './create-grid.js';
import { readPath, writePath } from './value-setters.js';

export type SelectOptionInput =
  string | number | boolean | Readonly<Record<string, unknown>>;

export interface SelectEditorParams<TRow extends object> {
  /** Static options. Primitives use themselves as value and label. */
  readonly options?: readonly SelectOptionInput[];
  /** Options for one row only. Wins over `options`. */
  readonly optionsFn?: (row: TRow) => readonly SelectOptionInput[];
  /** Key of the stored value in an option object. Defaults to 'value'. */
  readonly valueField?: string;
  /** Key of the display text in an option object. Defaults to 'label'. */
  readonly labelField?: string;
  /** Combo only: text that matches no option is committed as typed. Defaults to true. */
  readonly allowFreeText?: boolean;
  /** Typing filters the options. Defaults to true. */
  readonly filterable?: boolean;
}

export interface SelectEditorColumn<TRow extends object> {
  readonly id: string;
  readonly editor: 'select' | 'combo';
  readonly editorParams: SelectEditorParams<TRow>;
  /** Set to false for a read-only cell. */
  readonly editable?: boolean;
}

export interface SelectOption {
  readonly index: number;
  readonly value: unknown;
  readonly label: string;
}

export interface SelectCellChanged {
  readonly rowId: string;
  readonly columnId: string;
  readonly oldValue: unknown;
  readonly newValue: unknown;
  /** True when the value came from free text instead of an option. */
  readonly freeText: boolean;
}

export interface SelectEditorOptions<TRow extends object> {
  readonly columns: readonly SelectEditorColumn<TRow>[];
  readonly onCellValueChanged?: (event: SelectCellChanged) => void;
  /** Cells of the same row whose value is no longer among their options after a commit. */
  readonly onInvalidated?: (event: {
    readonly rowId: string;
    readonly columnIds: readonly string[];
  }) => void;
  /** Polite live-region text. */
  readonly onAnnounce?: (text: string) => void;
}

export interface SelectDisplay {
  readonly text: string;
  /** The stored value is not among the options. The raw value is shown. */
  readonly flagged: boolean;
}

export interface SelectEditorState {
  readonly open: boolean;
  readonly rowId: string | undefined;
  readonly columnId: string | undefined;
  readonly query: string;
  /** Options after filtering. */
  readonly options: readonly SelectOption[];
  readonly activeIndex: number;
  readonly listboxId: string;
  readonly activeId: string | undefined;
}

export type SelectCommitResult =
  | { readonly ok: true; readonly value: unknown; readonly freeText: boolean }
  | {
      readonly ok: false;
      readonly code: 'closed' | 'empty' | 'no-match';
      readonly message: string;
    };

export interface SelectEditorAria {
  readonly role: 'combobox';
  readonly 'aria-haspopup': 'listbox';
  readonly 'aria-expanded': 'true' | 'false';
  readonly 'aria-controls': string;
  readonly 'aria-autocomplete': 'list' | 'none';
  readonly 'aria-activedescendant'?: string;
}

export interface SelectEditor {
  /** Options for one cell. `optionsFn` receives that row. */
  getOptions(rowId: string, columnId: string): readonly SelectOption[];
  /** Label of the stored value, or the raw value flagged when it is not in the options. */
  getDisplay(rowId: string, columnId: string): SelectDisplay;
  isValueValid(rowId: string, columnId: string): boolean;
  /** Select columns of the row whose value is not in their options. */
  getInvalidColumns(rowId: string): readonly string[];
  /** Opens the editor with the current value highlighted. False for a read-only cell. */
  open(rowId: string, columnId: string): boolean;
  setQuery(text: string): void;
  /** Moves the highlight by 1 or -1 (clamped). */
  move(direction: 1 | -1): void;
  /** Commits an option by its stored value. */
  select(value: unknown): SelectCommitResult;
  /** Commits the highlighted option or, in combo mode, the typed text. */
  commit(): SelectCommitResult;
  cancel(): void;
  getState(): SelectEditorState;
  getAria(rowId: string, columnId: string): SelectEditorAria;
  getOptionAria(index: number): {
    readonly id: string;
    readonly role: 'option';
    readonly 'aria-selected': 'true' | 'false';
  };
  /** A slice of the filtered options, for a virtualized list. */
  getWindow(first: number, count: number): readonly SelectOption[];
  handleKey(
    event: { readonly key: string; preventDefault?: () => void },
    rowId: string,
    columnId: string,
  ): boolean;
}

interface Def<TRow extends object> {
  readonly kind: 'select' | 'combo';
  readonly params: SelectEditorParams<TRow>;
  readonly editable: boolean;
  readonly valueField: string;
  readonly labelField: string;
  readonly freeText: boolean;
  readonly filterable: boolean;
}

let sequence = 0;

/** Select and combo editor model: value and label fields, filtering, row-dependent options. */
export function createSelectEditor<TRow extends object>(
  api: GridApi<TRow>,
  options: SelectEditorOptions<TRow>,
): SelectEditor {
  const known = new Map(api.getColumns().map((c) => [c.id, c]));
  const defs = new Map<string, Def<TRow>>();
  options.columns.forEach((def, i) => {
    const path = `columns[${i}]`;
    if (!known.has(def.id))
      throw new GridConfigError(`${path}.id`, `unknown column "${def.id}"`);
    if (def.editor !== 'select' && def.editor !== 'combo')
      throw new GridConfigError(
        `${path}.editor`,
        'expected "select" or "combo"',
      );
    const p = def.editorParams;
    if (!p || (!Array.isArray(p.options) && typeof p.optionsFn !== 'function'))
      throw new GridConfigError(
        `${path}.editorParams`,
        'expected options or optionsFn',
      );
    defs.set(def.id, {
      kind: def.editor,
      params: p,
      editable: def.editable !== false,
      valueField: p.valueField ?? 'value',
      labelField: p.labelField ?? 'label',
      freeText: def.editor === 'combo' && p.allowFreeText !== false,
      filterable: p.filterable !== false,
    });
  });
  const prefix = `war-grid-select-${++sequence}`;
  const listboxId = `${prefix}-listbox`;
  const fieldOf = (id: string) => known.get(id)?.field ?? id;
  const need = (rowId: string, columnId: string) => {
    const def = defs.get(columnId);
    if (!def)
      throw new GridConfigError(
        'columnId',
        `no select editor on "${columnId}"`,
      );
    const node = api.getRowNode(rowId);
    if (!node) throw new GridConfigError('rowId', `unknown row "${rowId}"`);
    return { def, node };
  };
  const optionsOf = (def: Def<TRow>, row: TRow): readonly SelectOption[] => {
    let raw: readonly SelectOptionInput[] = [];
    try {
      raw = def.params.optionsFn
        ? def.params.optionsFn(row)
        : (def.params.options ?? []);
    } catch (error) {
      console.error(error);
    }
    return raw.map((item, index) => {
      if (typeof item === 'object' && item !== null) {
        const value = item[def.valueField];
        const label = item[def.labelField];
        return {
          index,
          value,
          label: textOf(label ?? value),
        };
      }
      return { index, value: item, label: String(item) };
    });
  };
  const textOf = (v: unknown): string =>
    typeof v === 'string'
      ? v
      : typeof v === 'number' || typeof v === 'boolean' || typeof v === 'bigint'
        ? String(v)
        : '';
  const displayOf = (def: Def<TRow>, row: TRow, columnId: string) => {
    const value = readPath(row, fieldOf(columnId));
    const hit = optionsOf(def, row).find((o) => Object.is(o.value, value));
    if (hit) return { text: hit.label, flagged: false };
    return {
      text: textOf(value),
      flagged: !(value === null || value === undefined || value === ''),
    };
  };

  let session:
    | { rowId: string; columnId: string; query: string; active: number }
    | undefined;

  const filtered = (): readonly SelectOption[] => {
    if (!session) return [];
    const { def, node } = need(session.rowId, session.columnId);
    const all = optionsOf(def, node.data);
    const q = session.query.trim().toLowerCase();
    if (!def.filterable || !q) return all;
    return all.filter((o) => o.label.toLowerCase().includes(q));
  };
  const header = (columnId: string) => known.get(columnId)?.header ?? columnId;
  const announce = (text: string) => options.onAnnounce?.(text);
  const reject = (
    code: 'closed' | 'empty' | 'no-match',
    message: string,
  ): SelectCommitResult => {
    if (session) announce(`${header(session.columnId)}: ${message}`);
    return { ok: false, code, message };
  };

  const finish = (value: unknown, freeText: boolean): SelectCommitResult => {
    if (!session) return { ok: false, code: 'closed', message: 'Not open' };
    const { rowId, columnId } = session;
    const { node } = need(rowId, columnId);
    const field = fieldOf(columnId);
    const oldValue = readPath(node.data, field);
    session = undefined;
    if (!Object.is(oldValue, value)) {
      const rows = api.getState().rows.slice();
      rows[node.index] = writePath(node.data, field, value);
      api.setRows(rows);
      api.flush();
      try {
        options.onCellValueChanged?.({
          rowId,
          columnId,
          oldValue,
          newValue: value,
          freeText,
        });
      } catch (error) {
        console.error(error);
      }
      const invalid = ctl
        .getInvalidColumns(rowId)
        .filter((c) => c !== columnId);
      if (invalid.length) {
        try {
          options.onInvalidated?.({ rowId, columnIds: invalid });
        } catch (error) {
          console.error(error);
        }
      }
    }
    return { ok: true, value, freeText };
  };

  const ctl: SelectEditor = {
    getOptions(rowId, columnId) {
      const { def, node } = need(rowId, columnId);
      return optionsOf(def, node.data);
    },
    getDisplay(rowId, columnId) {
      const { def, node } = need(rowId, columnId);
      return displayOf(def, node.data, columnId);
    },
    isValueValid(rowId, columnId) {
      return !ctl.getDisplay(rowId, columnId).flagged;
    },
    getInvalidColumns(rowId) {
      return [...defs.keys()].filter((c) => !ctl.isValueValid(rowId, c));
    },
    open(rowId, columnId) {
      const { def, node } = need(rowId, columnId);
      if (!def.editable) return false;
      if (session?.rowId === rowId && session.columnId === columnId)
        return true;
      const value = readPath(node.data, fieldOf(columnId));
      const at = optionsOf(def, node.data).findIndex((o) =>
        Object.is(o.value, value),
      );
      session = { rowId, columnId, query: '', active: at };
      announce(
        `${header(columnId)}: ${optionsOf(def, node.data).length} options`,
      );
      return true;
    },
    setQuery(text) {
      if (!session) return;
      const { def } = need(session.rowId, session.columnId);
      session.query = text;
      const list = filtered();
      const exact = list.findIndex(
        (o) => o.label.toLowerCase() === text.trim().toLowerCase(),
      );
      session.active =
        exact >= 0 ? exact : def.freeText || !list.length ? -1 : 0;
    },
    move(direction) {
      if (!session) return;
      const list = filtered();
      if (!list.length) {
        session.active = -1;
        return;
      }
      session.active =
        direction === 1
          ? Math.min(list.length - 1, session.active + 1)
          : Math.max(0, session.active - 1);
    },
    select(value) {
      if (!session) return { ok: false, code: 'closed', message: 'Not open' };
      const hit = filtered().find((o) => Object.is(o.value, value));
      if (!hit) return reject('no-match', 'no matching option');
      return finish(hit.value, false);
    },
    commit() {
      if (!session) return { ok: false, code: 'closed', message: 'Not open' };
      const { def } = need(session.rowId, session.columnId);
      const list = filtered();
      const active = list[session.active];
      if (active) return finish(active.value, false);
      const text = session.query.trim();
      if (!text) return reject('empty', 'enter or choose a value');
      const exact = list.find(
        (o) => o.label.toLowerCase() === text.toLowerCase(),
      );
      if (exact) return finish(exact.value, false);
      if (def.freeText) return finish(session.query, true);
      return reject('no-match', 'no matching option');
    },
    cancel() {
      session = undefined;
    },
    getState() {
      const list = filtered();
      return {
        open: session !== undefined,
        rowId: session?.rowId,
        columnId: session?.columnId,
        query: session?.query ?? '',
        options: list,
        activeIndex: session?.active ?? -1,
        listboxId,
        activeId:
          session && session.active >= 0 && list[session.active]
            ? `${prefix}-opt-${session.active}`
            : undefined,
      };
    },
    getAria(rowId, columnId) {
      const { def } = need(rowId, columnId);
      const state = ctl.getState();
      const open =
        state.open && state.rowId === rowId && state.columnId === columnId;
      return {
        role: 'combobox',
        'aria-haspopup': 'listbox',
        'aria-expanded': open ? 'true' : 'false',
        'aria-controls': listboxId,
        'aria-autocomplete': def.filterable ? 'list' : 'none',
        ...(open &&
          state.activeId && { 'aria-activedescendant': state.activeId }),
      };
    },
    getOptionAria(index) {
      return {
        id: `${prefix}-opt-${index}`,
        role: 'option',
        'aria-selected': session?.active === index ? 'true' : 'false',
      };
    },
    getWindow(first, count) {
      return filtered().slice(Math.max(0, first), Math.max(0, first) + count);
    },
    handleKey(event, rowId, columnId) {
      const stop = () => event.preventDefault?.();
      const isOpen = session?.rowId === rowId && session.columnId === columnId;
      switch (event.key) {
        case 'ArrowDown':
        case 'ArrowUp':
          stop();
          if (!isOpen) return ctl.open(rowId, columnId);
          ctl.move(event.key === 'ArrowDown' ? 1 : -1);
          return true;
        case 'Enter':
          stop();
          if (!isOpen) return ctl.open(rowId, columnId);
          ctl.commit();
          return true;
        case 'Escape':
          if (!isOpen) return false;
          stop();
          ctl.cancel();
          return true;
        default:
          return false;
      }
    },
  };
  return ctl;
}
