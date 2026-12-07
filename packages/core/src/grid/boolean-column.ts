import { GridConfigError } from './create-grid.js';

export type BooleanColumnDisplay = 'icon' | 'checkbox' | 'text';
export type BooleanColumnState = 'true' | 'false' | 'null' | 'invalid';

export interface BooleanCellValueChange {
  readonly rowId: string;
  readonly columnId: string;
  readonly oldValue: unknown;
  readonly newValue: boolean | null;
}

export interface BooleanColumnOptions {
  readonly type?: 'boolean';
  /** Defaults to 'icon'. */
  readonly booleanDisplay?: BooleanColumnDisplay;
  /** Defaults to 'Yes'. */
  readonly trueLabel?: string;
  /** Defaults to 'No'. */
  readonly falseLabel?: string;
  /** Defaults to 'Unknown'. */
  readonly nullLabel?: string;
  /** Defaults to 'Invalid'. */
  readonly invalidLabel?: string;
  /** Coerce 'true', 'false', 1 and 0 (and their string forms). Defaults to false: such values are invalid. */
  readonly coerce?: boolean;
  /** One-click and Space toggling. Defaults to false. */
  readonly editable?: boolean;
  /** Adds null to the edit cycle: true, false, null, true. Defaults to false. */
  readonly allowNull?: boolean;
  /** Return false for read-only rows inside an editable column. */
  readonly isRowEditable?: (rowId: string) => boolean;
  readonly columnId?: string;
  readonly onCellValueChange?: (event: BooleanCellValueChange) => void;
}

export interface BooleanCellDisplay {
  readonly state: BooleanColumnState;
  readonly label: string;
  readonly glyph: string;
  /** Plain text for cells that cannot hold markup: glyph and label. */
  readonly text: string;
  readonly checked: 'true' | 'false' | 'mixed';
}

export interface BooleanToggleResult {
  readonly changed: boolean;
  readonly oldValue: unknown;
  readonly newValue: boolean | null | undefined;
}

export interface BooleanColumn {
  readonly type: 'boolean';
  getDisplay(value: unknown): BooleanCellDisplay;
  /** Normalized state of a raw value, honouring `coerce`. */
  classify(value: unknown): BooleanColumnState;
  isEditable(rowId?: string): boolean;
  /** Computes the next value of an activation and fires one change event. The caller stores the value. */
  toggle(rowId: string, value: unknown): BooleanToggleResult;
  /** Space toggles. Returns undefined when the key was not handled. */
  handleKey(
    event: { readonly key: string; preventDefault?: () => void },
    rowId: string,
    value: unknown,
  ): BooleanToggleResult | undefined;
  /** Writes the cell: role=checkbox in checkbox mode, a text alternative in icon mode, the label in text mode. */
  renderCell(
    element: HTMLElement,
    value: unknown,
    options?: { readonly rowId?: string; readonly name?: string },
  ): void;
}

const glyphs: Record<
  BooleanColumnDisplay,
  Record<BooleanColumnState, string>
> = {
  icon: { true: '✓', false: '✗', null: '–', invalid: '!' },
  checkbox: { true: '☑', false: '☐', null: '▣', invalid: '!' },
  text: { true: '', false: '', null: '', invalid: '' },
};

const hiddenCss =
  'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';

const cellAttributes = [
  'role',
  'aria-checked',
  'aria-readonly',
  'aria-invalid',
  'aria-label',
  'tabindex',
];

/** Boolean column type: icon, checkbox or text display, tri-state null and one-click toggling. */
export function createBooleanColumn(
  options: BooleanColumnOptions = {},
): BooleanColumn {
  if (options.type !== undefined && options.type !== 'boolean')
    throw new GridConfigError('type', 'expected "boolean"');
  const display = options.booleanDisplay ?? 'icon';
  if (display !== 'icon' && display !== 'checkbox' && display !== 'text')
    throw new GridConfigError(
      'booleanDisplay',
      'expected "icon", "checkbox" or "text"',
    );
  const labels = {
    true: options.trueLabel ?? 'Yes',
    false: options.falseLabel ?? 'No',
    null: options.nullLabel ?? 'Unknown',
    invalid: options.invalidLabel ?? 'Invalid',
  };
  for (const [key, value] of Object.entries(labels))
    if (typeof value !== 'string')
      throw new GridConfigError(`${key}Label`, 'expected a string');
  const coerce = options.coerce === true;
  const columnId = options.columnId ?? 'boolean';

  const classify = (value: unknown): BooleanColumnState => {
    if (value === true) return 'true';
    if (value === false) return 'false';
    if (value === null || value === undefined) return 'null';
    if (!coerce) return 'invalid';
    if (typeof value === 'number') {
      if (value === 1) return 'true';
      if (value === 0) return 'false';
      return 'invalid';
    }
    if (typeof value === 'string') {
      const text = value.trim().toLowerCase();
      if (text === 'true' || text === '1') return 'true';
      if (text === 'false' || text === '0') return 'false';
    }
    return 'invalid';
  };
  const getDisplay = (value: unknown): BooleanCellDisplay => {
    const state = classify(value);
    const label = labels[state];
    const glyph = glyphs[display][state];
    return {
      state,
      label,
      glyph,
      text: glyph ? `${glyph} ${label}` : label,
      checked: state === 'true' ? 'true' : state === 'null' ? 'mixed' : 'false',
    };
  };
  const isEditable = (rowId?: string): boolean =>
    options.editable === true &&
    (rowId === undefined || options.isRowEditable?.(rowId) !== false);

  const toggle = (rowId: string, value: unknown): BooleanToggleResult => {
    if (!isEditable(rowId))
      return { changed: false, oldValue: value, newValue: undefined };
    const state = classify(value);
    let next: boolean | null;
    if (state === 'true') next = false;
    else if (state === 'false') next = options.allowNull === true ? null : true;
    else next = true;
    const result = { changed: true, oldValue: value, newValue: next };
    try {
      options.onCellValueChange?.({
        rowId,
        columnId,
        oldValue: value,
        newValue: next,
      });
    } catch (error) {
      console.error(error);
    }
    return result;
  };

  return {
    type: 'boolean',
    getDisplay,
    classify,
    isEditable,
    toggle,
    handleKey(event, rowId, value) {
      if (event.key !== ' ' && event.key !== 'Spacebar') return undefined;
      if (!isEditable(rowId)) return undefined;
      event.preventDefault?.();
      return toggle(rowId, value);
    },
    renderCell(element, value, settings = {}) {
      const doc = element.ownerDocument;
      for (const name of cellAttributes) element.removeAttribute(name);
      element.replaceChildren();
      element.style.textAlign = 'center';
      const d = getDisplay(value);
      if (display === 'text') element.textContent = d.label;
      else {
        const glyph = doc.createElement('span');
        glyph.setAttribute('aria-hidden', 'true');
        glyph.textContent = d.glyph;
        element.append(glyph);
        if (display === 'icon') {
          const text = doc.createElement('span');
          text.style.cssText = hiddenCss;
          text.textContent = d.label;
          element.append(text);
        }
      }
      if (display === 'checkbox') {
        element.setAttribute('role', 'checkbox');
        element.setAttribute('aria-checked', d.checked);
        element.setAttribute(
          'aria-label',
          settings.name ? `${settings.name}: ${d.label}` : d.label,
        );
        const editable = isEditable(settings.rowId);
        if (!editable) element.setAttribute('aria-readonly', 'true');
        element.setAttribute('tabindex', editable ? '0' : '-1');
      }
      if (d.state === 'invalid') element.setAttribute('aria-invalid', 'true');
    },
  };
}
