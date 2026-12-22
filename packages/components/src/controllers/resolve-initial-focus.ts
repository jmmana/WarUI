import { canFocus } from './focus-utils.js';

/** 'input', 'first-item', 'none' or a CSS selector resolved inside the dialog. */
export type InitialFocusTarget = 'input' | 'first-item' | 'none' | (string & {});

export interface InitialFocusOptions {
  /** Defaults to 'input'. */
  target?: InitialFocusTarget;
  /** The dialog element. It receives focus for 'none' and as a last resort. */
  dialog: HTMLElement;
  input?: HTMLElement | null;
  firstItem?: HTMLElement | null;
  /** Selects the whole query text of the focused text field. */
  selectQuery?: boolean;
}

/**
 * Moves focus into an open dialog without scrolling the page. Call it
 * synchronously from the user gesture that opened the dialog so mobile
 * keyboards open. Always leaves focus inside the dialog and returns the
 * focused element.
 */
export function resolveInitialFocus(options: InitialFocusOptions): HTMLElement {
  const {
    target = 'input',
    dialog,
    input,
    firstItem,
    selectQuery = false,
  } = options;
  let element: HTMLElement | null | undefined;
  if (target === 'input') element = input;
  else if (target === 'first-item') element = firstItem ?? input;
  else if (target !== 'none') {
    try {
      element = dialog.querySelector<HTMLElement>(target);
    } catch {
      element = null;
    }
    if (!element) {
      console.warn(
        `WarUI: initialFocus selector "${target}" matched no element; falling back to the input.`,
      );
      element = input;
    }
  }
  const focused = element && canFocus(element) ? element : dialog;
  if (focused === dialog && !dialog.hasAttribute('tabindex'))
    dialog.setAttribute('tabindex', '-1');
  focused.focus({ preventScroll: true });
  if (
    selectQuery &&
    (focused instanceof HTMLInputElement ||
      focused instanceof HTMLTextAreaElement)
  )
    focused.select();
  return focused;
}
