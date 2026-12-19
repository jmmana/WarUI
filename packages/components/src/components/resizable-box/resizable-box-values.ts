
export const NAMES: Record<string, string> = {
  n: 'resiTop',
  s: 'resiBottom',
  e: 'resiRight',
  w: 'resiLeft',
  ne: 'resiTopRight',
  nw: 'resiTopLeft',
  se: 'resiBottomRight',
  sw: 'resiBottomLeft',
};

export const PROVIDED = [
  'locale',
  'theme',
  'density',
  'respectReducedMotion',
] as const;
