export type SelectionAction =
  'select' | 'deselect' | 'select-all' | 'clear' | 'range';

export interface SelectionAnnouncementInput {
  readonly action: SelectionAction;
  readonly selected: number;
  readonly total: number;
  /** Label of the row or range acted on, such as "Ada Lovelace" or "A1 to C5". */
  readonly label?: string;
}

/** Message for a selection change. Only the change and the new count are spoken, never the whole selection. */
export function describeSelectionChange(
  input: SelectionAnnouncementInput,
): string {
  const { action, selected, total, label } = input;
  const count = `${selected.toLocaleString()} of ${total.toLocaleString()} selected`;
  switch (action) {
    case 'select':
      return `${label ?? 'Row'} selected. ${count}.`;
    case 'deselect':
      return `${label ?? 'Row'} deselected. ${count}.`;
    case 'select-all':
      return `All ${total.toLocaleString()} rows selected.`;
    case 'clear':
      return 'Selection cleared.';
    case 'range':
      return `${label ?? 'Range'} selected. ${count}.`;
  }
}

/** aria-selected value for a cell or row: true, false, or undefined when selection is not offered. */
export function ariaSelectedValue(
  selectable: boolean,
  selected: boolean,
): 'true' | 'false' | undefined {
  return selectable ? (selected ? 'true' : 'false') : undefined;
}

/** Sets aria-multiselectable on the grid and aria-selected on a row. */
export function applySelectionAria(
  grid: HTMLElement,
  row: HTMLElement,
  options: { multi: boolean; selectable: boolean; selected: boolean },
): void {
  if (options.selectable)
    grid.setAttribute('aria-multiselectable', String(options.multi));
  else grid.removeAttribute('aria-multiselectable');
  const value = ariaSelectedValue(options.selectable, options.selected);
  if (value) row.setAttribute('aria-selected', value);
  else row.removeAttribute('aria-selected');
}
