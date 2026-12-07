import { formatGridError } from './safe-error.js';

/** Context passed to a custom `errorRowRenderer`. */
export interface ErrorRowContext {
  readonly blockIndex: number;
  readonly startIndex: number;
  readonly endIndex: number;
  /** Plain-text error message. */
  readonly message: string;
}

/** Returns the text of an error band. */
export type ErrorRowRenderer = (context: ErrorRowContext) => string;

/** Description of one failed block, rendered as a single band. */
export interface BlockErrorBand {
  readonly index: number;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly error: unknown;
  /** Plain text. Render with textContent only. */
  readonly message: string;
  /** Band text from the renderer, or the default. Plain text. */
  readonly text: string;
  /** Label of the Retry button, for example 'Retry loading rows 201 to 300'. */
  readonly retryLabel: string;
  readonly role: 'alert';
}

/** @internal */
export function buildErrorBand(
  info: {
    readonly index: number;
    readonly startIndex: number;
    readonly endIndex: number;
    readonly error: unknown;
  },
  total: number | undefined,
  renderer?: ErrorRowRenderer,
): BlockErrorBand {
  const endIndex =
    total === undefined ? info.endIndex : Math.min(info.endIndex, total);
  const message = formatGridError(info.error, 'Failed to load rows').message;
  let text: string | undefined;
  if (renderer) {
    try {
      const result = renderer({
        blockIndex: info.index,
        startIndex: info.startIndex,
        endIndex,
        message,
      });
      if (typeof result === 'string') text = result;
    } catch {
      text = undefined;
    }
  }
  text ??= `Failed to load rows ${info.startIndex + 1} to ${endIndex}: ${message}`;
  return {
    index: info.index,
    startIndex: info.startIndex,
    endIndex,
    error: info.error,
    message,
    text,
    retryLabel: `Retry loading rows ${info.startIndex + 1} to ${endIndex}`,
    role: 'alert',
  };
}
