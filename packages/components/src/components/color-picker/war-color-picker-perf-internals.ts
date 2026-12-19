import type { SwatchesHost } from './features.js';

/**
 * Opt-in lifecycle and performance layer (area 12): debounced change emission,
 * panel mount tracking, intent prewarming, color-space modules, local
 * instrumentation and deterministic teardown.
 */
export type Host = SwatchesHost & HTMLElement;

type Rec = Record<string, unknown>;

export const rec = (h: object) => h as Rec;

export const priv = (h: object) =>
  h as unknown as {
    currentValue: string;
    event(name: string, detail: unknown): void;
    requestUpdate(): void;
  };

export const call = (h: object, name: string, detail: unknown) =>
  (rec(h)[name] as ((d: unknown) => void) | undefined)?.(detail);

export const now = () => globalThis.performance?.now() ?? Date.now();
