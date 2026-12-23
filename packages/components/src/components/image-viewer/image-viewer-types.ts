export interface WarImageViewerNote {
  /** Position as a fraction of the image, from 0 to 1. */
  x: number;
  y: number;
  width?: number;
  height?: number;
  text: string;
}

export interface WarImageViewerItem {
  src: string;
  alt?: string;
  caption?: string;
  thumb?: string;
  srcset?: string;
  fallback?: string;
  album?: string;
  tags?: string[];
  date?: string;
  credit?: string;
  meta?: Record<string, string>;
  /** Regions supplied by your data, such as faces or text. */
  regions?: WarImageViewerNote[];
}

/** What the host allows; `false` turns a tool off. Missing means allowed. */
export interface WarImageViewerPermissions {
  download?: boolean;
  print?: boolean;
  share?: boolean;
  edit?: boolean;
}

/** Share details defined by the host and only displayed here. */
export interface WarImageViewerShareInfo {
  url?: string;
  /** ISO date; after it the link is shown as expired. */
  expires?: string;
}

export interface WarImageViewerMark {
  selected?: boolean;
  favorite?: boolean;
  rating?: number;
  flag?: string;
  tags?: string[];
  comments?: string[];
  deleted?: boolean;
}

export interface WarImageViewerView {
  zoom: number;
  x: number;
  y: number;
  rotation: number;
  flipX: boolean;
  flipY: boolean;
}

export const HOME_VIEW: WarImageViewerView = {
  zoom: 1,
  x: 0,
  y: 0,
  rotation: 0,
  flipX: false,
  flipY: false,
};
