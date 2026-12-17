import type { SwatchesHost } from './features.js';

export type Rec = Record<string, unknown>;

export const rec = (host: SwatchesHost) => host as unknown as Rec;

export const str = (v: unknown, fallback: string): string =>
  typeof v === 'string' ? v : fallback;
