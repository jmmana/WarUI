/**
 * Behaviour of the command palette query input: placeholder (COMM-A03-F01),
 * autofocus on open (COMM-A03-F02) and the clear button (COMM-A03-F03).
 *
 * The helpers are framework-free so the palette component, the docs examples
 * and the framework wrappers share one implementation.
 */
import { resolveInitialFocus } from './focus-utils.js';

/** Default accessible name of the clear button. */
export const DEFAULT_CLEAR_BUTTON_LABEL = 'Clear search';

/**
 * Returns the placeholder to render, or `undefined` when none should be
 * rendered. An empty or undefined placeholder renders no attribute.
 *
 * The placeholder is a hint only. It is never an accessible name: the input
 * must keep its own `aria-label` or `aria-labelledby`. The text is always set
 * as an attribute, so HTML-like characters stay literal text, and it never
 * becomes the input value. Use `text-overflow: ellipsis` on the input so a
 * long placeholder truncates instead of wrapping.
 */
export function resolvePlaceholder(
  placeholder: string | null | undefined,
): string | undefined {
  return placeholder ? placeholder : undefined;
}

/** Sets or removes the `placeholder` attribute of the input. */
export function applyPlaceholder(
  input: HTMLInputElement,
  placeholder: string | null | undefined,
): void {
  const resolved = resolvePlaceholder(placeholder);
  if (resolved === undefined) input.removeAttribute('placeholder');
  else input.setAttribute('placeholder', resolved);
}

export interface AutoFocusOptions {
  /** Move focus into the input on open. Defaults to true. */
  autoFocus?: boolean;
  /**
   * Modal palettes always keep focus inside the dialog, so with `autoFocus`
   * false the dialog container is focused. Inline palettes leave focus
   * untouched. Defaults to true.
   */
  modal?: boolean;
  dialog: HTMLElement;
  input: HTMLElement | null;
}

/**
 * Moves focus on open without scrolling the page. Call it synchronously from
 * the gesture that opened the palette, once the input can be focused (after
 * the open transition if the input is hidden while it runs). Returns the
 * focused element, or `undefined` when focus was left where it was.
 *
 * Restore focus on close with `FocusRestoreController`: call `capture()`
 * before this function and `restore()` after closing.
 */
export function applyAutoFocus(
  options: AutoFocusOptions,
): HTMLElement | undefined {
  const { autoFocus = true, modal = true, dialog, input } = options;
  if (autoFocus) return resolveInitialFocus({ target: 'input', dialog, input });
  if (modal) return resolveInitialFocus({ target: 'none', dialog, input });
  return undefined;
}

export interface ClearVisibilityOptions {
  /** Defaults to true. */
  clearable?: boolean;
  query: string;
}

/** The clear button is shown only when clearable and the query is non-empty. */
export function isClearVisible(options: ClearVisibilityOptions): boolean {
  return (options.clearable ?? true) && options.query.length > 0;
}

/**
 * Creates the clear button: a native button named by `label`. It has
 * `tabindex="-1"` on purpose: Escape is the keyboard path to clear the query,
 * so the button would only add a redundant tab stop. Pointer and touch users
 * can still activate it.
 */
export function createClearButton(
  document: Document,
  label?: string,
): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('part', 'clear');
  button.setAttribute('aria-label', label?.trim() || DEFAULT_CLEAR_BUTTON_LABEL);
  button.tabIndex = -1;
  button.textContent = '×';
  return button;
}

export interface ClearQueryOptions {
  input: HTMLInputElement;
  /**
   * Asks the owner of a controlled query to change it. Return `false` when the
   * change is rejected; the query is then left alone and `onClear` is not
   * emitted.
   */
  setQuery?: (query: string) => boolean | void;
  /** Cancels an in-flight search request. */
  cancelPending?: () => void;
  /** Emitted once per accepted clear. */
  onClear?: () => void;
}

/**
 * Resets the query to an empty string and returns focus to the input.
 * Returns whether the query was cleared.
 */
export function clearQuery(options: ClearQueryOptions): boolean {
  const { input, setQuery, cancelPending, onClear } = options;
  if (setQuery?.('') === false) {
    input.focus({ preventScroll: true });
    return false;
  }
  input.value = '';
  cancelPending?.();
  onClear?.();
  input.focus({ preventScroll: true });
  return true;
}