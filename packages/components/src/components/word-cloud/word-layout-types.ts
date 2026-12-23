
export type WarWordCloudShape = 'rectangle' | 'ellipse' | 'circle' | 'diamond';

export type WarWordCloudSpiral = 'archimedean' | 'rectangular';

export type WarWordCloudScale = 'linear' | 'sqrt' | 'log';

export type WarWordCloudRotation =
  'horizontal' | 'orthogonal' | 'angled' | 'vertical';

export type WarWordCloudOverflow = 'shrink' | 'clip' | 'hide';

export interface WordInput {
  key: string;
  text: string;
  value: number;
  cluster: number;
  /** Words in cursive scripts are never rotated. */
  upright: boolean;
  /** Extra width after the text, for example a trend arrow. */
  extra: number;
}

export interface WordPlacement {
  key: string;
  x: number;
  y: number;
  size: number;
  angle: number;
  width: number;
  height: number;
  placed: boolean;
}

export interface WordLayoutOptions {
  width: number;
  height: number;
  shape: WarWordCloudShape;
  spiral: WarWordCloudSpiral;
  padding: number;
  /** `box` keeps the straight box of a turned word, `hull` tests its turned outline. */
  collisionMode?: 'box' | 'hull';
  seed: number;
  minFontSize: number;
  maxFontSize: number;
  fontSizeStep: number;
  scale: WarWordCloudScale;
  angles: number[];
  rotationProbability: number;
  lineHeight: number;
  overflow: WarWordCloudOverflow;
  centerX: number;
  centerY: number;
  anchor: string;
  clusters: number;
  rtl: boolean;
  measure: (text: string, size: number) => number;
}
