import type { WarSearchBoxRecognizer } from './search-box-types.js';

export const SYMBOLS = ['●', '■', '▲', '◆', '★'];

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

/** The speech recogniser of this browser, when it has one. */
export function browserRecognizer(): (() => WarSearchBoxRecognizer) | undefined {
  const scope = globalThis as unknown as Record<
    string,
    (new () => WarSearchBoxRecognizer) | undefined
  >;
  const Native = scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
  return Native ? () => new Native() : undefined;
}
