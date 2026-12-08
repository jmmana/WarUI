export type WarLightboxType =
  | 'image'
  | 'video'
  | 'audio'
  | 'iframe'
  | 'document'
  | 'html'
  | 'map'
  | 'panorama'
  | 'compare';

export interface WarLightboxHotspot {
  /** Position in percent of the media box. */
  x: number;
  y: number;
  label: string;
  text?: string;
}

export interface WarLightboxItem {
  id?: string;
  type?: WarLightboxType;
  src?: string;
  srcset?: string;
  sizes?: string;
  thumb?: string;
  /** Larger file used once the zoom passes 1.5. */
  zoomSrc?: string;
  placeholder?: string;
  alt?: string;
  title?: string;
  caption?: string;
  poster?: string;
  cover?: string;
  /** Plain text pages of a document, or the page count of a PDF. */
  pages?: readonly string[] | number;
  html?: string;
  lat?: number;
  lng?: number;
  /** "Before" image of a compare slide; `src` is the "after" one. */
  before?: string;
  sandbox?: string;
  aspectRatio?: string;
  hotspots?: readonly WarLightboxHotspot[];
  group?: string;
  [field: string]: unknown;
}

export interface WarLightboxTypeRule {
  pattern: string;
  type: WarLightboxType;
}

const RULES: readonly [RegExp, WarLightboxType][] = [
  [/^data:image\/|\.(avif|gif|jpe?g|png|svg|webp)(\?|#|$)/i, 'image'],
  [/^data:video\/|\.(mp4|webm|ogv|mov)(\?|#|$)/i, 'video'],
  [/^data:audio\/|\.(mp3|wav|ogg|m4a|flac)(\?|#|$)/i, 'audio'],
  [/^data:application\/pdf|\.pdf(\?|#|$)/i, 'document'],
  [/youtube\.com\/embed|player\.vimeo\.com|\.html?(\?|#|$)/i, 'iframe'],
];

/** The item type: explicit, from your rules, or from the address. */
export function detectType(
  item: WarLightboxItem,
  rules: readonly WarLightboxTypeRule[] = [],
): WarLightboxType {
  if (item.type) return item.type;
  if (item.html !== undefined) return 'html';
  if (item.lat !== undefined && item.lng !== undefined) return 'map';
  if (item.before) return 'compare';
  if (item.pages !== undefined) return 'document';
  const src = item.src ?? '';
  const own = rules.find((rule) => src.includes(rule.pattern));
  if (own) return own.type;
  return RULES.find(([pattern]) => pattern.test(src))?.[1] ?? 'image';
}

/** Only web, blob, relative and media data addresses are loaded or opened. */
export function safeUrl(url: string | undefined): string {
  if (!url) return '';
  const text = url.trim();
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(text)?.[1]?.toLowerCase();
  if (!scheme || ['http', 'https', 'blob'].includes(scheme)) return text;
  return /^data:(image|video|audio)\/|^data:application\/pdf/i.test(text)
    ? text
    : '';
}

export interface WarLightboxView {
  zoom: number;
  x: number;
  y: number;
  rotation: number;
  flipX: boolean;
  flipY: boolean;
}

export const initialView = (): WarLightboxView => ({
  zoom: 1,
  x: 0,
  y: 0,
  rotation: 0,
  flipX: false,
  flipY: false,
});

/** Zooms around a point given relative to the centre of the stage. */
export function zoomAround(
  view: WarLightboxView,
  zoom: number,
  px: number,
  py: number,
): WarLightboxView {
  const ratio = zoom / view.zoom;
  return {
    ...view,
    zoom,
    x: px - (px - view.x) * ratio,
    y: py - (py - view.y) * ratio,
  };
}

/** Keeps the zoomed media from leaving the stage. */
export function clampPan(
  view: WarLightboxView,
  width: number,
  height: number,
): WarLightboxView {
  const limitX = (width * (view.zoom - 1)) / 2;
  const limitY = (height * (view.zoom - 1)) / 2;
  const clamp = (value: number, limit: number) =>
    Math.min(limit, Math.max(-limit, value)) || 0;
  return { ...view, x: clamp(view.x, limitX), y: clamp(view.y, limitY) };
}

/** The slide after `step`, or the same one at an end without looping. */
export function stepIndex(
  index: number,
  step: number,
  length: number,
  loop: boolean,
): number {
  if (!length) return 0;
  const next = index + step;
  if (loop) return ((next % length) + length) % length;
  return Math.min(length - 1, Math.max(0, next));
}

export interface WarLightboxAdapter<T = unknown> {
  toModel(source: T): readonly WarLightboxItem[];
  fromModel(items: readonly WarLightboxItem[]): T;
}

/** Adapter for `{ url, name }[]` records. */
export const warLightboxFileAdapter: WarLightboxAdapter<
  readonly { url: string; name: string }[]
> = {
  toModel: (files) =>
    files.map((f) => ({ src: f.url, title: f.name, alt: f.name })),
  fromModel: (items) =>
    items.map((i) => ({ url: i.src ?? '', name: i.title ?? '' })),
};

const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c,
  );

/** Server markup: plain links that still work without scripts. */
export function renderWarLightboxSsr(
  items: readonly WarLightboxItem[],
): string {
  const links = items
    .map(
      (i) =>
        `<a href="${escapeHtml(safeUrl(i.src))}">${escapeHtml(i.title ?? i.alt ?? '')}</a>`,
    )
    .join('');
  return `<war-lightbox>${links}</war-lightbox>`;
}
