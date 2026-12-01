import { type ReactiveController } from 'lit';
import { type ControllerHost } from './focus-utils.js';

/** Where an open request came from. Local only: nothing is ever sent anywhere. */
export const OpenSource = {
  Hotkey: 'hotkey',
  Trigger: 'trigger',
  Api: 'api',
  DeepLink: 'deep-link',
} as const;
export type OpenSource = (typeof OpenSource)[keyof typeof OpenSource];

export interface OpenRequest {
  /** Defaults to 'api'. */
  source?: OpenSource;
  /** The chord that fired, for example "Mod+K", when the source is a hotkey. */
  keys?: string;
  /** Application context. Values need not be serialisable and are kept by reference. */
  context?: Readonly<Record<string, unknown>>;
}

export interface OpenContextInfo {
  readonly source: OpenSource;
  readonly keys?: string;
  readonly context?: Readonly<Record<string, unknown>>;
}

/**
 * Holds the metadata of the current open. Context is visible to
 * war-before-open listeners and to command providers through getOpenContext().
 */
export class OpenContextController implements ReactiveController {
  private current?: OpenContextInfo;

  constructor(
    private readonly host: ControllerHost,
    private readonly options: {
      /** Return true when the state persistence policy (F19) keeps context across close. */
      persist?: () => boolean;
    } = {},
  ) {
    host.addController(this);
  }

  /**
   * Records the context of an open and fires the cancelable war-before-open
   * event. Calling it while already open replaces the context. When a listener
   * cancels the event the previous context is restored and false is returned.
   */
  beginOpen(request: OpenRequest = {}): boolean {
    const previous = this.current;
    const next: OpenContextInfo = Object.freeze({
      source: request.source ?? OpenSource.Api,
      ...(request.keys === undefined ? {} : { keys: request.keys }),
      ...(request.context === undefined ? {} : { context: request.context }),
    });
    this.current = next;
    const proceed = this.host.dispatchEvent(
      new CustomEvent('war-before-open', {
        detail: next,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    if (!proceed) this.current = previous;
    return proceed;
  }

  /** Returns the context of the current open, or undefined when closed. */
  getOpenContext(): OpenContextInfo | undefined {
    return this.current;
  }

  /** Call on close. Clears the context unless the persistence policy keeps it. */
  endOpen(): void {
    if (!this.options.persist?.()) this.current = undefined;
  }

  /** Clears the context unconditionally. */
  clear(): void {
    this.current = undefined;
  }

  hostDisconnected(): void {
    this.clear();
  }
}