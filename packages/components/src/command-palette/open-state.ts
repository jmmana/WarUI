import { type Visibility } from './visibility.js';

export type OpenChangeReason = 'hotkey' | 'api' | 'escape';

export interface OpenChangeDetail {
  open: boolean;
  reason: OpenChangeReason;
}

/**
 * Controlled and uncontrolled open state on top of a Visibility.
 * Controlled: the host's `open` prop is the source of truth and requests are
 * only announced. Uncontrolled: requests apply immediately and are announced.
 */
export class OpenState {
  private controlled = false;

  constructor(
    private readonly visibility: Visibility,
    private readonly notify: (detail: OpenChangeDetail) => void,
    /** Resolves once the host has rendered any prop change made during notify. */
    private readonly rendered: () => Promise<unknown> = () =>
      Promise.resolve(),
  ) {}

  get isControlled(): boolean {
    return this.controlled;
  }

  /** Applies the initial state without animation. `open` wins over `defaultOpen`. */
  initialize(open: boolean | undefined, defaultOpen: boolean): void {
    this.controlled = open !== undefined;
    this.visibility.reset(open ?? defaultOpen);
  }

  /**
   * Follows the `open` prop after it changed. Returns the new mode when the
   * component switched between controlled and uncontrolled.
   */
  sync(open: boolean | undefined): 'controlled' | 'uncontrolled' | undefined {
    const controlled = open !== undefined;
    const switched =
      controlled === this.controlled
        ? undefined
        : controlled
          ? 'controlled'
          : 'uncontrolled';
    this.controlled = controlled;
    if (open !== undefined && open !== this.visibility.isOpen)
      void this.visibility.set(open);
    return switched;
  }

  /**
   * Requests a state. No-op requests fire nothing. In controlled mode the
   * returned promise settles once the host rendered; if the parent did not
   * accept the change it resolves without any transition.
   */
  request(open: boolean, reason: OpenChangeReason): Promise<void> {
    if (open === this.visibility.isOpen) return this.visibility.settled();
    if (this.controlled) {
      this.notify({ open, reason });
      return this.rendered().then(() => this.visibility.settled());
    }
    const done = this.visibility.set(open);
    this.notify({ open, reason });
    return done;
  }
}