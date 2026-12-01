export type PaletteLifecycleType =
  | 'beforeOpen'
  | 'open'
  | 'afterOpen'
  | 'beforeClose'
  | 'close'
  | 'afterClose';
export type PaletteEventType = PaletteLifecycleType | 'openChange';

export interface PaletteLifecycleDetail {
  id: string;
  type: PaletteEventType;
  reason: string;
  source: string;
  /** Present on openChange only. */
  open?: boolean;
}

export interface PaletteTransitionOptions {
  /** Why the transition happens, for example 'hotkey' or 'escape'. Defaults to 'api'. */
  reason?: string;
  /** Who started it, for example 'keyboard' or 'pointer'. Defaults to 'api'. */
  source?: string;
}

export interface PaletteLifecycleOptions {
  id: string;
  /** Receives the events. They bubble and are composed. */
  host: EventTarget;
  /** Makes the palette visible. A returned promise delays afterOpen. */
  show: () => unknown;
  /** Hides the palette. A returned promise delays afterClose. */
  hide: () => unknown;
}

type Base = Required<PaletteTransitionOptions>;

/** DOM event name for a lifecycle event, for example war-palette-before-open. */
export function paletteEventName(type: PaletteEventType): string {
  return `war-palette-${type.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
}

/**
 * Orders open and close as: cancelable before event, state change (open or
 * close, then openChange), then the after event once show/hide has settled.
 * A prevented before event changes nothing and emits nothing else. Calls made
 * from inside a before listener are ignored. A reversal during show/hide
 * suppresses the superseded after event. Errors thrown by listeners follow DOM
 * semantics: they are reported and do not veto the transition.
 */
export class PaletteLifecycle {
  private opened = false;
  private destroyed = false;
  private vetting = false;
  private generation = 0;

  constructor(private readonly options: PaletteLifecycleOptions) {}

  get isOpen(): boolean {
    return this.opened;
  }

  /** Resolves true if the palette opened, false if it was vetoed or ignored. */
  open(options: PaletteTransitionOptions = {}): Promise<boolean> {
    if (this.destroyed || this.vetting || this.opened)
      return Promise.resolve(false);
    const base = this.base(options);
    if (!this.emit('beforeOpen', base, true)) return Promise.resolve(false);
    return this.commit(true, base);
  }

  /** Resolves true if the palette closed, false if it was vetoed or ignored. */
  close(options: PaletteTransitionOptions = {}): Promise<boolean> {
    if (this.destroyed || this.vetting || !this.opened)
      return Promise.resolve(false);
    const base = this.base(options);
    if (!this.emit('beforeClose', base, true)) return Promise.resolve(false);
    return this.commit(false, base);
  }

  toggle(options: PaletteTransitionOptions = {}): Promise<boolean> {
    return this.opened ? this.close(options) : this.open(options);
  }

  /** Closes an open palette. Cancelling beforeClose is ignored. No further transitions run. */
  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    if (!this.opened) return;
    const base: Base = { reason: 'destroy', source: 'api' };
    this.emit('beforeClose', base, true);
    // Teardown cannot report errors from hide(), so they are dropped here.
    void this.commit(false, base).catch(() => undefined);
  }

  private base(options: PaletteTransitionOptions): Base {
    return { reason: options.reason ?? 'api', source: options.source ?? 'api' };
  }

  private async commit(open: boolean, base: Base): Promise<boolean> {
    this.opened = open;
    const generation = ++this.generation;
    this.emit(open ? 'open' : 'close', base);
    this.emit('openChange', { ...base, open });
    // A listener may have reversed the state; its own transition drives show/hide.
    if (generation !== this.generation) return true;
    await (open ? this.options.show() : this.options.hide());
    if (generation === this.generation)
      this.emit(open ? 'afterOpen' : 'afterClose', base);
    return true;
  }

  private emit(
    type: PaletteEventType,
    detail: Base & { open?: boolean },
    cancelable = false,
  ): boolean {
    if (cancelable) this.vetting = true;
    try {
      return this.options.host.dispatchEvent(
        new CustomEvent<PaletteLifecycleDetail>(paletteEventName(type), {
          detail: { ...detail, id: this.options.id, type },
          bubbles: true,
          composed: true,
          cancelable,
        }),
      );
    } finally {
      if (cancelable) this.vetting = false;
    }
  }
}