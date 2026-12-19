import type { SwatchesHost } from './features.js';

/**
 * Developer-experience layer (area 14): change callbacks, test ids, API
 * metadata, deprecations, warnings, test mode, recent colors and checks.
 */
export type Host = SwatchesHost & HTMLElement;

type Rec = Record<string, unknown>;

export const rec = (h: object) => h as Rec;

export const priv = (h: object) =>
  h as unknown as {
    color: Record<'h' | 's' | 'v' | 'a', number>;
    currentValue: string;
    isOpen: boolean;
    event(name: string, detail: unknown): void;
    setColor(v: unknown): void;
  };

export const call = (h: object, name: string, detail: unknown) =>
  (rec(h)[name] as ((d: unknown) => void) | undefined)?.(detail);


export /* ---- environment ---- */
const production = () =>
  (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process?.env?.NODE_ENV === 'production';
