import { GridConfigError } from './create-grid.js';
import type { CellValidation, ValidationError } from './cell-validation.js';

export type ValidationIndicatorStyle = 'border' | 'icon' | 'corner' | 'all';
export type ShowErrorOn = 'focus' | 'hover' | 'always';

export interface ErrorTemplateContext {
  readonly rowId: string;
  readonly field: string;
}

export interface ErrorIndicatorOptions {
  /** Defaults to 'all'. */
  readonly validationIndicator?: ValidationIndicatorStyle;
  /** Builds the popover text from the errors. Defaults to the messages joined by '. '. */
  readonly errorTemplate?: (
    errors: readonly ValidationError[],
    context: ErrorTemplateContext,
  ) => string;
  /** Defaults to 'focus'. */
  readonly showErrorOn?: ShowErrorOn;
  readonly onChange?: () => void;
}

export interface CellIndicator {
  readonly invalid: boolean;
  /** `war-cell--invalid` while invalid, otherwise empty. */
  readonly className: string;
  readonly border: boolean;
  /** Render a decorative icon with aria-hidden=true. */
  readonly icon: boolean;
  readonly corner: boolean;
  /** Id of the tooltip, linked with aria-describedby only while an error exists. */
  readonly describedBy: string | undefined;
  readonly tooltipId: string;
  readonly message: string;
  /** One entry per error. More than one means the popover shows a list. */
  readonly messages: readonly string[];
  /** Popover visibility (role=tooltip). */
  readonly visible: boolean;
  /** Screen reader text, e.g. "Invalid: Price must be greater than 0". */
  readonly announcement: string;
}

export interface ErrorIndicators {
  getIndicator(rowId: string, field: string): CellIndicator;
  /** `cellClassRules.invalid` equivalent. */
  readonly cellClassRules: {
    invalid(rowId: string, field: string): boolean;
  };
  setFocusedCell(rowId: string | undefined, field?: string): void;
  setHoveredCell(rowId: string | undefined, field?: string): void;
  /** Esc: hides the popover of the focused cell. Focus is untouched. Returns true when something was dismissed. */
  dismiss(): boolean;
  setShowErrorOn(mode: ShowErrorOn): void;
  setValidationIndicator(style: ValidationIndicatorStyle): void;
  onChange(listener: () => void): () => void;
  dispose(): void;
}

const styles: readonly string[] = ['border', 'icon', 'corner', 'all'];
const modes: readonly string[] = ['focus', 'hover', 'always'];
const sep = '\u0000';

/** Derives accessible, non-color-only error indicators and popover state from a cell validation. */
export function createErrorIndicators(
  validation: CellValidation,
  options: ErrorIndicatorOptions = {},
): ErrorIndicators {
  let style: ValidationIndicatorStyle = options.validationIndicator ?? 'all';
  let mode: ShowErrorOn = options.showErrorOn ?? 'focus';
  const checkStyle = (value: string) => {
    if (!styles.includes(value))
      throw new GridConfigError(
        'validationIndicator',
        'expected "border", "icon", "corner" or "all"',
      );
  };
  const checkMode = (value: string) => {
    if (!modes.includes(value))
      throw new GridConfigError(
        'showErrorOn',
        'expected "focus", "hover" or "always"',
      );
  };
  checkStyle(style);
  checkMode(mode);
  if (
    options.errorTemplate !== undefined &&
    typeof options.errorTemplate !== 'function'
  )
    throw new GridConfigError('errorTemplate', 'expected a function');
  let focused: string | undefined;
  let hovered: string | undefined;
  let dismissed: string | undefined;
  const listeners = new Set<() => void>();
  if (options.onChange) listeners.add(options.onChange);
  const key = (rowId: string, field: string) => `${rowId}${sep}${field}`;
  const notify = () => {
    for (const l of [...listeners]) {
      try {
        l();
      } catch (error) {
        console.error(error);
      }
    }
  };
  const off = validation.onCellValidationChange((event) => {
    if (dismissed === key(event.rowId, event.field)) dismissed = undefined;
    notify();
  });

  const controller: ErrorIndicators = {
    getIndicator(rowId, field) {
      const errors = validation.getCellErrors(rowId, field);
      const invalid = errors.length > 0;
      const k = key(rowId, field);
      const tooltipId = `${validation.getErrorId(rowId, field)}-tip`;
      const messages = errors.map((e) => e.message);
      const context = { rowId, field };
      const message = invalid
        ? options.errorTemplate
          ? options.errorTemplate(errors, context)
          : messages.join('. ')
        : '';
      const wanted =
        mode === 'always' ||
        (mode === 'focus' && focused === k) ||
        (mode === 'hover' && hovered === k);
      return {
        invalid,
        className: invalid ? 'war-cell--invalid' : '',
        border: invalid && (style === 'border' || style === 'all'),
        icon: invalid && (style === 'icon' || style === 'all'),
        corner: invalid && (style === 'corner' || style === 'all'),
        describedBy: invalid ? tooltipId : undefined,
        tooltipId,
        message,
        messages,
        visible: invalid && wanted && dismissed !== k,
        announcement: invalid ? `Invalid: ${message}` : '',
      };
    },
    cellClassRules: {
      invalid: (rowId, field) =>
        validation.getCellErrors(rowId, field).length > 0,
    },
    setFocusedCell(rowId, field) {
      const next =
        rowId === undefined || field === undefined
          ? undefined
          : key(rowId, field);
      if (next === focused) return;
      focused = next;
      dismissed = undefined;
      notify();
    },
    setHoveredCell(rowId, field) {
      const next =
        rowId === undefined || field === undefined
          ? undefined
          : key(rowId, field);
      if (next === hovered) return;
      hovered = next;
      notify();
    },
    dismiss() {
      const k = focused ?? hovered;
      if (k === undefined || dismissed === k) return false;
      const at = k.indexOf(sep);
      const visible = controller.getIndicator(
        k.slice(0, at),
        k.slice(at + 1),
      ).visible;
      if (!visible) return false;
      dismissed = k;
      notify();
      return true;
    },
    setShowErrorOn(next) {
      checkMode(next);
      mode = next;
      notify();
    },
    setValidationIndicator(next) {
      checkStyle(next);
      style = next;
      notify();
    },
    onChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      off();
      listeners.clear();
    },
  };
  return controller;
}
