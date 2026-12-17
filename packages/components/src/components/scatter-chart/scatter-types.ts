import type { WarSparklineShape } from '../sparkline/sparkline-core.js';
import { correlation, mean, scale, type XY } from './scatter-math.js';

export type WarScatterShape = WarSparklineShape | 'cross';

export interface WarScatterSeries {
  name: string;
  data: unknown[];
  shape?: WarScatterShape;
  /** Uses the second vertical axis. */
  secondAxis?: boolean;
}

export interface WarScatterReference {
  axis: 'x' | 'y';
  /** A number, or `mean` / `median` of the shown points. */
  value: number | 'mean' | 'median';
  label?: string;
}

export interface WarScatterAnnotation {
  x: number;
  y: number;
  text: string;
}

export interface WarScatterView {
  x?: XY;
  y?: XY;
}

export interface WarScatterStats {
  count: number;
  meanX: number;
  meanY: number;
  correlation: number;
  quartilesY: [number, number, number];
}

export interface Frame {
  left: number;
  right: number;
  top: number;
  bottom: number;
  x: ReturnType<typeof scale>;
  y: ReturnType<typeof scale>;
  xDomain: XY;
  yDomain: XY;
}
