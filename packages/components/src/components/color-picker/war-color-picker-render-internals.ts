import type { SwatchesHost } from './features.js';
import type { WarColorPickerColor } from './color.js';

/**
 * Opt-in rendering layer (area 12): strategy selection, pure CSS gradients,
 * high-DPI canvas with a bounded bitmap cache, thumb compositing options and
 * pausing while hidden. Nothing here runs unless the options are set.
 */
export type Host = SwatchesHost & HTMLElement;

type Rec = Record<string, unknown>;

export type Full = Required<WarColorPickerColor>;

export const rec = (h: object) => h as Rec;

export const priv = (h: object) =>
  h as unknown as {
    color: Full;
    sliderOrientation: string;
    gesture: unknown;
    event(name: string, detail: unknown): void;
    requestUpdate(): void;
    shouldUpdate?: () => boolean;
  };

export const num = (v: unknown, d: number): number =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : d;
