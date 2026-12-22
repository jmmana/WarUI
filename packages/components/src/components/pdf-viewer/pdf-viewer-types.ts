/** Public types of the PDF viewer, including the contract of a PDF engine. */

/** What the engine opens: an address, or a private copy of the bytes. */
export type WarPdfViewerSource =
  { url: string; data?: never } | { data: Uint8Array; url?: never };

/** What `src` accepts. */
export type WarPdfViewerInput =
  string | Blob | ArrayBuffer | Uint8Array | null | undefined;

export interface WarPdfViewerOpenContext {
  /** The password the reader typed, after the engine asked for one. */
  password?: string;
  /** Aborted when the document is no longer wanted. */
  signal: AbortSignal;
  /** Reports download progress; `total` is 0 when unknown. */
  onProgress(loaded: number, total: number): void;
}

/**
 * The PDF engine your application supplies (pdf.js through a small adapter).
 * WarUI ships and imports none. Reject with an error whose `code` is
 * `password-required` or `password-incorrect` to ask for a password.
 */
export interface WarPdfViewerEngine {
  open(
    source: WarPdfViewerSource,
    context: WarPdfViewerOpenContext,
  ): Promise<WarPdfViewerDocument>;
}

/** An open document. */
export interface WarPdfViewerDocument {
  readonly pageCount: number;
  /** Pages are numbered from 1. */
  getPage(pageNumber: number): Promise<WarPdfViewerPage>;
  getOutline?(): Promise<readonly WarPdfViewerOutlineItem[]>;
  /** The bytes of the file, for Download. */
  getData?(): Promise<Uint8Array>;
  destroy(): void;
}

/** One page. Sizes are in points at 100 %, with the page's own rotation applied. */
export interface WarPdfViewerPage {
  readonly width: number;
  readonly height: number;
  /**
   * Draws the page: size the canvas to `width * scale` by `height * scale`
   * pixels and paint it. Stop when `signal` aborts.
   */
  render(
    canvas: HTMLCanvasElement,
    options: { scale: number; signal: AbortSignal },
  ): Promise<void>;
  getText?(): Promise<readonly WarPdfViewerTextRun[]>;
  getLinks?(): Promise<readonly WarPdfViewerLink[]>;
}

/** A piece of text and its box, in page points from the top left corner. */
export interface WarPdfViewerTextRun {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Clockwise degrees around the top left corner. */
  angle?: number;
  /** A line ends after this run. */
  endsLine?: boolean;
}

/** A clickable box: an outside address or a page of the same document. */
export interface WarPdfViewerLink {
  x: number;
  y: number;
  width: number;
  height: number;
  url?: string;
  page?: number;
}

export interface WarPdfViewerOutlineItem {
  title: string;
  page?: number;
  url?: string;
  items?: readonly WarPdfViewerOutlineItem[];
}

/** A percentage, or a size that follows the viewport. */
export type WarPdfViewerZoom = number | 'fit-width' | 'fit-page';

export type WarPdfViewerSidebar = '' | 'thumbnails' | 'outline';

export type WarPdfViewerState =
  'idle' | 'loading' | 'ready' | 'password' | 'error';

export type WarPdfViewerErrorKind = 'no-engine' | 'load';

export interface WarPdfViewerErrorDetail {
  kind: WarPdfViewerErrorKind;
  message: string;
}

export interface WarPdfViewerSearchOptions {
  matchCase?: boolean;
  wholeWord?: boolean;
}

export interface WarPdfViewerSearchDetail {
  query: string;
  /** Number of the highlighted match, from 1; 0 when there is none. */
  current: number;
  total: number;
  /** True while pages are still being read. */
  busy: boolean;
}
