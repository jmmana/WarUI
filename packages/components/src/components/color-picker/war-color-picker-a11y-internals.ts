import type { WarColorPickerColor } from './color.js';
import type { SwatchesHost } from './features.js';

type Rec = Record<string, unknown>;

export type Full = Required<WarColorPickerColor>;

export type Axis = 'h' | 's' | 'v' | 'a';

export const rec = (host: SwatchesHost) => host as unknown as Rec;

export const str = (v: unknown, fallback: string): string =>
  typeof v === 'string' ? v : fallback;

export const priv = (host: SwatchesHost) =>
  host as unknown as {
    color: Full;
    input(c: WarColorPickerColor): void;
    commit(before: WarColorPickerColor): void;
    disabled: boolean;
    readonly: boolean;
    alphaEnabled: boolean;
    isOpen: boolean;
  };
