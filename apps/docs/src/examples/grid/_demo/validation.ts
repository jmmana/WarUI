import type { CellEditing, CellValidation } from '@warlockcode/warui-core';

/**
 * Wraps a cell editing instance so that committing an edit goes through a
 * cell validation controller (`validation.commit`) instead of writing straight
 * to the grid. The demo view opens and closes the editor as usual.
 */
export function validatedEditing(
  inner: CellEditing,
  getValidation: () => CellValidation | undefined,
  options: {
    /** Converts the editor text into the value that is validated and stored. */
    readonly parse?: (columnId: string, text: string) => unknown;
    /** Called with the commit result of every edit. */
    readonly onResult?: (
      result: ReturnType<CellValidation['commit']>,
      cell: { readonly rowId: string; readonly columnId: string },
    ) => void;
  } = {},
): CellEditing {
  return {
    ...inner,
    stopEditing(cancel = false) {
      const state = inner.getEditingCell();
      const validation = getValidation();
      if (cancel || !state || !validation) return inner.stopEditing(cancel);
      const value = options.parse
        ? options.parse(state.columnId, state.value)
        : state.value;
      const result = validation.commit(state.rowId, state.columnId, value);
      inner.stopEditing(true);
      options.onResult?.(result, state);
      return true;
    },
  };
}

/** Writes the validation state (aria-invalid, describedby, message) of a cell onto a rendered demo cell. */
export function renderValidatedCell(
  cell: HTMLElement,
  validation: CellValidation,
  rowId: string,
  field: string,
  text: string,
): void {
  cell.textContent = text;
  const aria = validation.getCellAria(rowId, field);
  const host = cell.parentElement;
  if (aria.invalid) host?.setAttribute('aria-invalid', 'true');
  if (aria.describedBy)
    host?.setAttribute('aria-describedby', aria.describedBy);
  if (aria.message) {
    const note = cell.ownerDocument.createElement('small');
    note.id = validation.getErrorId(rowId, field);
    note.textContent = ` ${aria.message}`;
    cell.append(note);
  }
}
