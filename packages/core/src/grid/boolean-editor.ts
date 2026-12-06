import { GridConfigError, type GridApi } from './create-grid.js';
import { readPath, writePath } from './value-setters.js';

export type BooleanEditorKind = 'checkbox' | 'switch';
export type BooleanState = 'true' | 'false' | 'indeterminate';

export interface BooleanEditorColumn {
  readonly id: string;
  /** Defaults to 'checkbox'. */
  readonly editor?: BooleanEditorKind;
  /** Adds the indeterminate (null) state. Checkbox only. */
  readonly triState?: boolean;
  /** Stored for the checked state. Defaults to true. */
  readonly trueValue?: unknown;
  /** Stored for the unchecked state. Defaults to false. */
  readonly falseValue?: unknown;
  /** Set to false for a read-only cell: it shows its state but cannot be toggled. */
  readonly editable?: boolean;
}

export interface BooleanCellChanged {
  readonly rowId: string;
  readonly columnId: string;
  readonly oldValue: unknown;
  readonly newValue: unknown;
}

export interface BooleanEditorOptions {
  readonly columns: readonly BooleanEditorColumn[];
  /** A click toggles the value. Defaults to false. */
  readonly singleClickToggle?: boolean;
  /** Space on a selected row toggles every selected row of the column. Defaults to false. */
  readonly bulkToggle?: boolean;
  readonly getSelectedRowIds?: () => readonly string[];
  readonly onCellValueChanged?: (event: BooleanCellChanged) => void;
  /** Polite live-region text such as "Enabled: checked". */
  readonly onAnnounce?: (text: string) => void;
}

export interface BooleanCellAria {
  readonly role: 'checkbox' | 'switch';
  readonly 'aria-checked': 'true' | 'false' | 'mixed';
  readonly 'aria-readonly'?: 'true';
}

export interface BooleanEditor {
  /** Display state. A value that is neither trueValue nor falseValue (including null) is indeterminate with triState, otherwise unchecked. */
  getState(rowId: string, columnId: string): BooleanState;
  /** Toggles one cell, or the selected rows with bulkToggle. Returns false when not editable. */
  toggle(rowId: string, columnId: string): boolean;
  /** Space toggles. Returns true when the key was handled. */
  handleKey(
    event: { readonly key: string; preventDefault?: () => void },
    rowId: string,
    columnId: string,
  ): boolean;
  /** Toggles with singleClickToggle. The second click of a double-click is ignored. */
  click(
    rowId: string,
    columnId: string,
    event?: { readonly detail?: number },
  ): boolean;
  isEditable(columnId: string): boolean;
  getAria(rowId: string, columnId: string): BooleanCellAria;
  setSingleClickToggle(enabled: boolean): void;
}

const nextState = (state: BooleanState, tri: boolean): BooleanState => {
  if (!tri) return state === 'true' ? 'false' : 'true';
  if (state === 'true') return 'false';
  if (state === 'false') return 'indeterminate';
  return 'true';
};

/**
 * Boolean cell editing without an edit mode. Tri-state order: checked, unchecked,
 * indeterminate (null), checked.
 */
export function createBooleanEditor<TRow extends object>(
  api: GridApi<TRow>,
  options: BooleanEditorOptions,
): BooleanEditor {
  const known = new Map(api.getColumns().map((c) => [c.id, c]));
  const defs = new Map<string, Required<BooleanEditorColumn>>();
  options.columns.forEach((def, i) => {
    const path = `columns[${i}]`;
    if (!known.has(def.id))
      throw new GridConfigError(`${path}.id`, `unknown column "${def.id}"`);
    const editor = def.editor ?? 'checkbox';
    if (editor !== 'checkbox' && editor !== 'switch')
      throw new GridConfigError(
        `${path}.editor`,
        'expected "checkbox" or "switch"',
      );
    if (def.triState === true && editor === 'switch')
      throw new GridConfigError(
        `${path}.triState`,
        'requires the checkbox editor',
      );
    const trueValue = 'trueValue' in def ? def.trueValue : true;
    const falseValue = 'falseValue' in def ? def.falseValue : false;
    if (Object.is(trueValue, falseValue))
      throw new GridConfigError(
        `${path}.trueValue`,
        'must differ from falseValue',
      );
    defs.set(def.id, {
      id: def.id,
      editor,
      triState: def.triState === true,
      trueValue,
      falseValue,
      editable: def.editable !== false,
    });
  });
  let single = options.singleClickToggle === true;
  const fieldOf = (id: string) => known.get(id)?.field ?? id;
  const need = (rowId: string, columnId: string) => {
    const def = defs.get(columnId);
    if (!def)
      throw new GridConfigError(
        'columnId',
        `no boolean editor on "${columnId}"`,
      );
    const node = api.getRowNode(rowId);
    if (!node) throw new GridConfigError('rowId', `unknown row "${rowId}"`);
    return { def, node };
  };
  const stateOf = (
    def: Required<BooleanEditorColumn>,
    value: unknown,
  ): BooleanState => {
    if (Object.is(value, def.trueValue)) return 'true';
    if (Object.is(value, def.falseValue)) return 'false';
    return def.triState ? 'indeterminate' : 'false';
  };
  const valueOf = (def: Required<BooleanEditorColumn>, s: BooleanState) =>
    s === 'true' ? def.trueValue : s === 'false' ? def.falseValue : null;
  const read = (row: TRow, columnId: string) =>
    readPath(row, fieldOf(columnId));

  const ctl: BooleanEditor = {
    getState(rowId, columnId) {
      const { def, node } = need(rowId, columnId);
      return stateOf(def, read(node.data, columnId));
    },
    isEditable: (columnId) => defs.get(columnId)?.editable === true,
    toggle(rowId, columnId) {
      const { def, node } = need(rowId, columnId);
      if (!def.editable) return false;
      const target = nextState(
        stateOf(def, read(node.data, columnId)),
        def.triState,
      );
      const value = valueOf(def, target);
      const selected = options.getSelectedRowIds?.() ?? [];
      const ids =
        options.bulkToggle === true &&
        selected.length > 1 &&
        selected.includes(rowId)
          ? selected
          : [rowId];
      const rows = api.getState().rows.slice();
      const changes: BooleanCellChanged[] = [];
      for (const id of ids) {
        const n = api.getRowNode(id);
        if (!n) continue;
        const oldValue = read(n.data, columnId);
        if (Object.is(oldValue, value)) continue;
        rows[n.index] = writePath(n.data, fieldOf(columnId), value);
        changes.push({ rowId: id, columnId, oldValue, newValue: value });
      }
      if (changes.length) {
        api.setRows(rows);
        api.flush();
        for (const change of changes) {
          try {
            options.onCellValueChanged?.(change);
          } catch (error) {
            console.error(error);
          }
        }
      }
      const header = known.get(columnId)?.header ?? columnId;
      options.onAnnounce?.(
        `${header}: ${target === 'true' ? 'checked' : target === 'false' ? 'not checked' : 'mixed'}`,
      );
      return true;
    },
    handleKey(event, rowId, columnId) {
      if (event.key !== ' ' && event.key !== 'Spacebar') return false;
      if (!ctl.isEditable(columnId)) return false;
      event.preventDefault?.();
      return ctl.toggle(rowId, columnId);
    },
    click(rowId, columnId, event) {
      if (!single || (event?.detail ?? 1) > 1) return false;
      return ctl.toggle(rowId, columnId);
    },
    getAria(rowId, columnId) {
      const { def } = need(rowId, columnId);
      const state = ctl.getState(rowId, columnId);
      return {
        role: def.editor,
        'aria-checked':
          state === 'true'
            ? 'true'
            : state === 'indeterminate' && def.editor === 'checkbox'
              ? 'mixed'
              : 'false',
        ...(!def.editable && { 'aria-readonly': 'true' as const }),
      };
    },
    setSingleClickToggle(enabled) {
      single = enabled;
    },
  };
  return ctl;
}
