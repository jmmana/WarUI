import { type ReactiveController } from 'lit';
import { activeElement, canFocus, type ControllerHost } from './focus-utils.js';

export interface RestoreFocusOptions {
  /** Pass false to leave focus where a command placed it. Defaults to true. */
  restoreFocus?: boolean;
}

interface TextSelection {
  start: number;
  end: number;
  direction?: 'forward' | 'backward' | 'none';
}

function readSelection(element: HTMLElement): TextSelection | undefined {
  if (
    !(element instanceof HTMLInputElement) &&
    !(element instanceof HTMLTextAreaElement)
  )
    return undefined;
  const { selectionStart, selectionEnd, selectionDirection } = element;
  if (selectionStart === null || selectionEnd === null) return undefined;
  return {
    start: selectionStart,
    end: selectionEnd,
    direction: selectionDirection ?? undefined,
  };
}

/** Saves and restores focus around disclosure and overlay interactions. */
export class FocusRestoreController implements ReactiveController {
  private previous?: HTMLElement;
  private selection?: TextSelection;

  constructor(private readonly host: ControllerHost) {
    host.addController(this);
  }

  /** Records the deep active element. Call it before the open transition begins. */
  capture(): void {
    const document = this.host.ownerDocument;
    const focused = activeElement(document);
    const usable =
      focused instanceof HTMLElement &&
      focused !== document.body &&
      focused !== document.documentElement;
    this.previous = usable ? focused : undefined;
    this.selection = usable ? readSelection(focused) : undefined;
  }

  /**
   * Chain: captured element, then fallback, then nothing (focus stays on the
   * body). Hidden, disabled, inert and detached elements are skipped.
   */
  restore(fallback?: HTMLElement, options: RestoreFocusOptions = {}): void {
    const target = this.previous;
    const selection = this.selection;
    this.previous = undefined;
    this.selection = undefined;
    if (options.restoreFocus === false) return;
    if (target?.isConnected && canFocus(target)) {
      target.focus();
      if (
        selection &&
        (target instanceof HTMLInputElement ||
          target instanceof HTMLTextAreaElement)
      ) {
        try {
          target.setSelectionRange(
            selection.start,
            selection.end,
            selection.direction,
          );
        } catch {
          // The input type does not support selection.
        }
      }
    } else if (fallback?.isConnected && canFocus(fallback)) fallback.focus();
  }

  hostDisconnected(): void {
    this.restore();
  }
}
