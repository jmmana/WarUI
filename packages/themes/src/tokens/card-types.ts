/** One documented `--war-card-*` token. */
export interface CardToken {
  name: string;
  category:
    | 'color'
    | 'border'
    | 'radius'
    | 'spacing'
    | 'typography'
    | 'elevation'
    | 'motion'
    | 'sizing'
    | 'high-contrast'
    | 'print';
  /** `paint` tokens never force layout; `layout` tokens change box sizes. */
  affects: 'paint' | 'layout';
  /** CSS property the token controls. */
  property: string;
  /** Documented fallback, built from base tokens. */
  default: string;
  description: string;
}
