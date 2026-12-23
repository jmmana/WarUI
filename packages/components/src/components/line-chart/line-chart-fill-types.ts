/** Option and event types of the fills. Types only, nothing to download. */
export interface LineEmphasis {
  /** `false` turns the plot hover, the tap and `war-series-focus` off. */
  enabled?: boolean;
  /** Opacity of the fills that are not in focus. */
  dimOpacity?: number;
  /** Fill opacity of the series in focus. */
  activeOpacity?: number;
}

export interface LineBandInterval {
  low: number;
  high: number;
}

/** What the band formatter and `war-band-hover` receive. */
export interface LineBandPayload {
  seriesId: string;
  x: string;
  /** The value of the line at x; null without a line or in a gap. */
  center: number | null;
  /** The bounds of the first band; null in a gap. */
  low: number | null;
  high: number | null;
  /** Every band with both bounds at x, in declaration order. */
  intervals: LineBandInterval[];
}

export interface LineLinkOptions {
  /** Id of the line this band belongs to: same colour, legend entry and visibility. */
  linkedTo?: string;
}

/** What linking adds to a resolved series. */
export interface LineLinkState extends LineLinkOptions {
  /** The link has been applied. */
  isJoined?: boolean;
  /** The line it is linked to draws it and lists it. */
  isLinked?: boolean;
}
