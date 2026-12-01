/**
 * Layered Escape handling for a command palette (COMM-A03-F19).
 *
 * Each Escape peels one layer, in this order: dismiss sub-focus (a focused chip or inline
 * suggestion), exit the active mode (prefix mode), clear the query, remove tokens, close.
 * Exiting an IME composition comes first, but that belongs to the browser: Escape during a
 * composition is never handled here.
 */

export type PaletteEscapeLayer =
  'sub-focus' | 'mode' | 'query' | 'tokens' | 'close';

/** `layered` peels one layer per press; `close` closes on the first press. */
export type PaletteEscapeBehavior = 'layered' | 'close';

/** What the palette looks like at the moment Escape is pressed. */
export interface PaletteEscapeState {
  /** An IME composition is active. */
  composing: boolean;
  /** A chip or an inline suggestion has focus. */
  subFocus: boolean;
  /** A prefix mode (`>`, `@`, `#`, `:`) is active. */
  mode: boolean;
  query: string;
  /** Number of token / chip filters. */
  tokens: number;
}

export interface PaletteEscapePayload {
  /** The layer about to be handled. */
  layer: PaletteEscapeLayer;
  readonly defaultPrevented: boolean;
  /** Stops the default action for this layer. The key press still counts as handled. */
  preventDefault(): void;
}

export interface PaletteEscapeConfig {
  /** Reads the current palette state. */
  state: () => PaletteEscapeState;
  /** Default `layered`. */
  escapeBehavior?: PaletteEscapeBehavior;
  /** Clearing the query also removes tokens, in the same press. Default `false`. */
  clearRemovesTokens?: boolean;
  /** Called before the layer is handled. */
  onEscape?: (payload: PaletteEscapePayload) => void;
  onDismissSubFocus?: () => void;
  onExitMode?: () => void;
  /** Return `false` when the clear was rejected (a controlled query whose parent refused). */
  onClearQuery?: () => boolean | void;
  onRemoveTokens?: () => void;
  onClose?: () => void;
}

export interface PaletteEscapeResult {
  handled: boolean;
  layer?: PaletteEscapeLayer;
  /** `onEscape` called `preventDefault`, so the layer's action was skipped. */
  prevented: boolean;
  /** The query clear was rejected; the next Escape moves on to the following layer. */
  rejected: boolean;
}

/** The part of `KeyboardEvent` used by {@link PaletteEscape.handleKeyDown}. */
export interface PaletteEscapeKeyEvent {
  key: string;
  isComposing?: boolean;
  keyCode?: number;
  preventDefault(): void;
  stopPropagation(): void;
}

const UNHANDLED: PaletteEscapeResult = {
  handled: false,
  prevented: false,
  rejected: false,
};

export class PaletteEscape {
  private readonly config: PaletteEscapeConfig;
  private rejectedQuery: string | undefined;

  constructor(config: PaletteEscapeConfig) {
    this.config = config;
  }

  /** The layer the next Escape would handle, or `undefined` while composing. */
  nextLayer(): PaletteEscapeLayer | undefined {
    const state = this.config.state();
    return state.composing ? undefined : this.layerFor(state);
  }

  /** Handles one Escape press. */
  handle(): PaletteEscapeResult {
    const state = this.config.state();
    if (state.composing) return UNHANDLED;
    if (state.query !== this.rejectedQuery) this.rejectedQuery = undefined;
    const layer = this.layerFor(state);

    let prevented = false;
    const payload: PaletteEscapePayload = {
      layer,
      get defaultPrevented() {
        return prevented;
      },
      preventDefault() {
        prevented = true;
      },
    };
    this.config.onEscape?.(payload);
    if (prevented) return { handled: true, layer, prevented, rejected: false };

    let rejected = false;
    switch (layer) {
      case 'sub-focus':
        this.config.onDismissSubFocus?.();
        break;
      case 'mode':
        this.config.onExitMode?.();
        break;
      case 'query':
        if (this.config.onClearQuery?.() === false) {
          // Remember it so the next Escape does not try the same clear again.
          this.rejectedQuery = state.query;
          rejected = true;
        } else if (this.config.clearRemovesTokens && state.tokens > 0) {
          this.config.onRemoveTokens?.();
        }
        break;
      case 'tokens':
        this.config.onRemoveTokens?.();
        break;
      case 'close':
        this.config.onClose?.();
        break;
    }
    return { handled: true, layer, prevented: false, rejected };
  }

  /**
   * Keydown adapter. Ignores other keys and any Escape during IME composition. A handled
   * Escape is stopped so a dialog around the palette does not also react to it.
   */
  handleKeyDown(event: PaletteEscapeKeyEvent): PaletteEscapeResult {
    if (event.key !== 'Escape' || event.isComposing || event.keyCode === 229)
      return UNHANDLED;
    const result = this.handle();
    if (result.handled) {
      event.preventDefault();
      event.stopPropagation();
    }
    return result;
  }

  private layerFor(state: PaletteEscapeState): PaletteEscapeLayer {
    if (this.config.escapeBehavior === 'close') return 'close';
    if (state.subFocus) return 'sub-focus';
    if (state.mode) return 'mode';
    if (state.query !== '' && state.query !== this.rejectedQuery)
      return 'query';
    if (state.tokens > 0) return 'tokens';
    return 'close';
  }
}
