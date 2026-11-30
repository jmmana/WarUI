import { type ReactiveControllerHost } from 'lit';

export type ControllerHost = HTMLElement & ReactiveControllerHost;

export function activeElement(root: Document | ShadowRoot): Element | null {
  let element = root.activeElement;
  while (element?.shadowRoot?.activeElement)
    element = element.shadowRoot.activeElement;
  return element;
}

export function canFocus(element: HTMLElement): boolean {
  if (element.matches(':disabled, [aria-disabled="true"]')) return false;
  let parent: HTMLElement | null = element;
  while (parent) {
    if (parent.hidden || parent.inert) return false;
    const style = parent.ownerDocument.defaultView?.getComputedStyle(parent);
    if (style?.display === 'none' || style?.visibility === 'hidden')
      return false;
    const root = parent.getRootNode();
    parent =
      parent.parentElement ??
      (root instanceof ShadowRoot && root.host instanceof HTMLElement
        ? root.host
        : null);
  }
  return true;
}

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
