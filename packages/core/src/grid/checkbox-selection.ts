import { GridConfigError } from './create-grid.js';
import {
  createMultiRowSelection,
  type ClickModifiers,
  type MultiRowSelection,
  type MultiRowSelectionOptions,
} from './multi-selection.js';

/** Input passed to a custom `renderSelectionCell`. */
export interface SelectionCellContext {
  readonly rowKey: string;
  readonly checked: boolean;
  readonly disabled: boolean;
  /** Accessible name, e.g. "Select row: Article title". */
  readonly label: string;
  readonly document: Document;
}

/**
 * Returns the element shown in the selection cell. When it is not a native
 * checkbox input, the grid sets role="checkbox", aria-checked and aria-label
 * if they are missing, and wires click and Space.
 */
export type SelectionCellRenderer = (
  context: SelectionCellContext,
) => HTMLElement;

export interface CheckboxSelectionOptions extends Pick<
  MultiRowSelectionOptions,
  | 'selectedRowKeys'
  | 'isRowSelectable'
  | 'platform'
  | 'getRowKeys'
  | 'onSelectionChange'
> {
  /** Adds the leading checkbox column. Defaults to false. */
  readonly checkboxSelection?: boolean;
  /** Whether a click elsewhere in the row selects it. Defaults to false. */
  readonly selectOnRowClick?: boolean;
  /** Keep the checkbox column visible during horizontal scroll. Defaults to false. */
  readonly checkboxColumnPinned?: boolean;
  /** Column width in pixels, clamped to at least 24. Defaults to 40. */
  readonly checkboxColumnWidth?: number;
  /** Cell for a non-selectable row: a disabled checkbox or none. Defaults to 'disabled'. */
  readonly nonSelectable?: 'disabled' | 'none';
  /** Text used in the checkbox name. Defaults to the row key. */
  readonly getRowLabel?: (rowKey: string) => string;
  readonly renderSelectionCell?: SelectionCellRenderer;
}

export interface CheckboxColumn {
  readonly id: 'war-select';
  readonly width: number;
  readonly pinned: boolean;
  /** Accessible name of the header cell. */
  readonly header: string;
}

export interface CheckboxCell {
  readonly kind: 'checkbox' | 'disabled' | 'none';
  readonly checked: boolean;
  readonly disabled: boolean;
  readonly label: string;
}

export interface CheckboxSelection {
  isCheckboxSelection(): boolean;
  setCheckboxSelection(enabled: boolean): void;
  isSelectOnRowClick(): boolean;
  setSelectOnRowClick(enabled: boolean): void;
  /** The column definition, or undefined while the column is off. */
  getColumn(): CheckboxColumn | undefined;
  getCell(rowKey: string): CheckboxCell;
  /** Toggles one row. With Shift, selects the range from the anchor. Returns true on change. */
  toggleCheckbox(rowKey: string, event?: ClickModifiers): boolean;
  /** Handles a click outside the checkbox. Does nothing unless selectOnRowClick is true. */
  rowClick(rowKey: string, event?: ClickModifiers): boolean;
  /** Fills a cell element with the checkbox for a row (custom renderer or native input). */
  renderCell(element: HTMLElement, rowKey: string): void;
  getSelectedRowKeys(): readonly string[];
  getSelectedCount(): number;
  isSelected(rowKey: string): boolean;
  clear(): void;
  getSelection(): MultiRowSelection;
}

const minColumnWidth = 24;

/** Checkbox selection column on top of multi-row selection. */
export function createCheckboxSelection(
  options: CheckboxSelectionOptions = {},
): CheckboxSelection {
  let enabled = options.checkboxSelection === true;
  let onRowClick = options.selectOnRowClick === true;
  const requested = options.checkboxColumnWidth ?? 40;
  if (typeof requested !== 'number' || !Number.isFinite(requested) || requested <= 0)
    throw new GridConfigError(
      'checkboxColumnWidth',
      'expected a positive number',
    );
  const width = Math.max(minColumnWidth, requested);
  const pinned = options.checkboxColumnPinned === true;
  const nonSelectable = options.nonSelectable ?? 'disabled';
  if (nonSelectable !== 'disabled' && nonSelectable !== 'none')
    throw new GridConfigError('nonSelectable', 'expected "disabled" or "none"');
  if (
    options.renderSelectionCell !== undefined &&
    typeof options.renderSelectionCell !== 'function'
  )
    throw new GridConfigError('renderSelectionCell', 'expected a function');
  const selectable = (key: string) => options.isRowSelectable?.(key) !== false;
  const sel = createMultiRowSelection({
    selectionMode: 'multiple',
    multiSelectTrigger: 'click',
    ...(options.selectedRowKeys && { selectedRowKeys: options.selectedRowKeys }),
    ...(options.isRowSelectable && { isRowSelectable: options.isRowSelectable }),
    ...(options.platform && { platform: options.platform }),
    ...(options.getRowKeys && { getRowKeys: options.getRowKeys }),
    ...(options.onSelectionChange && {
      onSelectionChange: options.onSelectionChange,
    }),
  });
  const labelOf = (key: string) =>
    `Select row: ${options.getRowLabel ? options.getRowLabel(key) : key}`;

  const controller: CheckboxSelection = {
    isCheckboxSelection: () => enabled,
    setCheckboxSelection(value) {
      enabled = value;
    },
    isSelectOnRowClick: () => onRowClick,
    setSelectOnRowClick(value) {
      onRowClick = value;
    },
    getColumn: () =>
      enabled
        ? { id: 'war-select', width, pinned, header: 'Select rows' }
        : undefined,
    getCell(key) {
      const checked = sel.isSelected(key);
      const label = labelOf(key);
      if (!enabled) return { kind: 'none', checked, disabled: true, label };
      if (!selectable(key))
        return {
          kind: nonSelectable === 'none' ? 'none' : 'disabled',
          checked: false,
          disabled: true,
          label,
        };
      return { kind: 'checkbox', checked, disabled: false, label };
    },
    toggleCheckbox(key, event = {}) {
      if (!enabled) return false;
      sel.setMultiSelectTrigger('click');
      return sel.click(key, event);
    },
    rowClick(key, event = {}) {
      if (!onRowClick) return false;
      sel.setMultiSelectTrigger('modifier');
      try {
        return sel.click(key, event);
      } finally {
        sel.setMultiSelectTrigger('click');
      }
    },
    renderCell(element, key) {
      const cell = controller.getCell(key);
      element.replaceChildren();
      if (cell.kind === 'none') return;
      const doc = element.ownerDocument;
      let control: HTMLElement;
      if (options.renderSelectionCell) {
        control = options.renderSelectionCell({
          rowKey: key,
          checked: cell.checked,
          disabled: cell.disabled,
          label: cell.label,
          document: doc,
        });
        const native =
          control instanceof HTMLInputElement && control.type === 'checkbox';
        if (!native) {
          if (!control.hasAttribute('role'))
            control.setAttribute('role', 'checkbox');
          control.setAttribute('aria-checked', String(cell.checked));
          if (!control.hasAttribute('aria-label'))
            control.setAttribute('aria-label', cell.label);
          if (cell.disabled) control.setAttribute('aria-disabled', 'true');
          control.addEventListener('keydown', (event) => {
            if (event.key !== ' ' || cell.disabled) return;
            event.preventDefault();
            event.stopPropagation();
            controller.toggleCheckbox(key, event);
          });
        }
      } else {
        const input = doc.createElement('input');
        input.type = 'checkbox';
        input.checked = cell.checked;
        input.disabled = cell.disabled;
        input.setAttribute('aria-label', cell.label);
        control = input;
      }
      control.tabIndex = -1;
      if (!cell.disabled)
        control.addEventListener('click', (event) => {
          event.stopPropagation();
          controller.toggleCheckbox(key, event);
        });
      element.append(control);
    },
    getSelectedRowKeys: () => sel.getSelectedRowKeys(),
    getSelectedCount: () => sel.getSelectedCount(),
    isSelected: (key) => sel.isSelected(key),
    clear: () => sel.clear(),
    getSelection: () => sel,
  };
  return controller;
}
