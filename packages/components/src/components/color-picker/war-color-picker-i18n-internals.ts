export type Msgs = Record<string, string>;

type Rec = Record<string, unknown>;

export const rec = (host: object) => host as Rec;

export const str = (v: unknown, fallback: string): string =>
  typeof v === 'string' && v ? v : fallback;

export const lc = (s: string) => s.toLowerCase();
