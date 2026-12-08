import { css, LitElement, type CSSResultGroup } from 'lit';

export abstract class WarElement extends LitElement {
  static override styles: CSSResultGroup = css`
    :host {
      box-sizing: border-box;
      color: var(--war-color-on-surface);
      font-family: var(--war-font-family);
      line-height: var(--war-line-height-normal);
    }
    *,
    *::before,
    *::after {
      box-sizing: inherit;
    }

    :host(:focus-visible),
    :focus-visible {
      outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
        var(--war-focus-ring-color, var(--war-color-focus-ring));
      outline-offset: var(--war-focus-ring-offset, 2px);
    }
  `;

  protected readonly disposables = new Set<() => void>();

  /** Returns the current CSS direction, including the inherited direction. */
  protected get direction(): 'ltr' | 'rtl' {
    // Optional call: a pending update can run after a test environment has
    // removed the DOM globals.
    return this.ownerDocument.defaultView?.getComputedStyle?.(this)
      .direction === 'rtl'
      ? 'rtl'
      : 'ltr';
  }

  /** Dispatches a typed, composed event that bubbles outside the shadow root. */
  protected emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    return this.dispatchEvent(
      new CustomEvent<T>(`war-${name}`, {
        detail,
        bubbles: true,
        composed: true,
        cancelable: options.cancelable ?? false,
      }),
    );
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    const cleanups = [...this.disposables];
    this.disposables.clear();
    const failures: unknown[] = [];
    for (const dispose of cleanups) {
      try {
        dispose();
      } catch (error) {
        failures.push(error);
      }
    }
    if (failures.length)
      throw new AggregateError(failures, 'WarUI cleanup failed');
  }
}
