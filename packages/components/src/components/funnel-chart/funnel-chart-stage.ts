import type { WarChartMark } from '../chart-kit/chart-types.js';

/** Where one stage sits: its span on the main axis, widths, box and label spots. */
export interface StagePlace {
  readonly mark: WarChartMark;
  readonly index: number;
  readonly place: number;
  readonly len: number;
  readonly mid: number;
  readonly top: number;
  readonly bottom: number;
  readonly rect: { x: number; y: number; width: number; height: number };
  readonly tx: number;
  readonly ty: number;
  readonly lx: number;
  readonly ly: number;
}
