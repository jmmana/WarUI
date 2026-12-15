import { css, html, nothing, type PropertyValues } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import {
  TileCache,
  averageHash,
  cropRect,
  groupSimilar,
  levelFor,
  pickMetadata,
  pixelText,
  readExif,
  slidesHtml,
  sniffFormat,
  tileLevels,
  visibleTiles,
  type WarImageMetadata,
  type WarSlideLayout,
  type WarTile,
  type WarTileSource,
} from './image-tools.js';
import { en as imageViewerMessages } from '@warlockcode/warui-core/i18n/messages/image-viewer';
import { registerMessages } from '../../base/messages.js';

registerMessages('image-viewer', 'en', imageViewerMessages);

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

const home: WarImageViewerView = {
  zoom: 1,
  x: 0,
  y: 0,
  rotation: 0,
  flipX: false,
  flipY: false,
};

/**
 * Shows one image of a set with zoom, pan, rotation, thumbnails, a slideshow
 * and notes. All data stays with the host.
 * @tag war-image-viewer
 * @fires war-change - The shown image changed. Detail: `{ index }`.
 * @fires war-zoom - The view changed. Detail: the view.
 * @fires war-mark - Selection, rating, tags, comments or deletion changed.
 * @fires war-action - Cancelable; download, print or share is about to run.
 * @fires war-annotate - A note was added.
 * @csspart stage - Area around the image.
 * @csspart image - The shown image.
 * @csspart toolbar - Tool buttons.
 * @csspart caption - Caption text.
 * @csspart thumbs - Thumbnail strip.
 */
export class WarImageViewer extends WarKitElement {
  static readonly suffix = 'image-viewer';

  static override properties = {
    ...WarKitElement.properties,
    items: { attribute: false },
    index: { type: Number, reflect: true },
    fit: { reflect: true },
    background: {},
    framed: { type: Boolean, reflect: true },
    ratio: {},
    ambient: { type: Boolean },
    rendering: {},
    zoom: { type: Number },
    minZoom: { type: Number, attribute: 'min-zoom' },
    maxZoom: { type: Number, attribute: 'max-zoom' },
    zoomLevels: { attribute: 'zoom-levels' },
    keepView: { type: Boolean, attribute: 'keep-view' },
    minimap: { type: Boolean },
    transition: { reflect: true },
    loop: { type: Boolean },
    thumbnails: { type: Boolean },
    grid: { type: Boolean },
    playing: { type: Boolean, reflect: true },
    interval: { type: Number },
    preload: { type: Number },
    hashKey: { attribute: 'hash-key' },
    filter: {},
    sort: {},
    album: {},
    toolbar: {},
    tools: {},
    info: { type: Boolean },
    watermark: {},
    contextMenu: { type: Boolean, attribute: 'context-menu' },
    mode: { reflect: true },
    open: { type: Boolean, reflect: true },
    editable: { type: Boolean },
    annotating: { type: Boolean, reflect: true },
    adjust: {},
    protect: { type: Boolean },
    respectOrientation: { type: Boolean, attribute: 'respect-orientation' },
    inspector: { type: Boolean },
    pixelGrid: { type: Boolean, attribute: 'pixel-grid' },
    permissions: { attribute: false },
    shareInfo: { attribute: false },
    metadataFields: { attribute: 'metadata-fields' },
    hidePrivate: { type: Boolean, attribute: 'hide-private' },
    tiles: { attribute: false },
    editor: { type: Boolean },
    cropRatio: { attribute: 'crop-ratio' },
    straighten: { type: Number },
    diagnosticsPanel: { type: Boolean, attribute: 'diagnostics-panel' },
    metadata: { state: true },
    pixel: { state: true },
    edited: { state: true },
    duplicateGroups: { state: true },
    tileWindow: { state: true },
    notes: { attribute: false },
    marks: { attribute: false },
    broken: { state: true },
    ready: { type: Boolean, reflect: true },
    view: { state: true },
    menu: { state: true },
  };

  static override styles = [
    WarKitElement.styles,
    css`
      :host {
        display: block;
        container-type: inline-size;
        min-inline-size: min(20rem, 80vw);
      }
      .kit {
        display: flex;
        flex-direction: column;
        gap: var(--_gap);
      }
      .stage {
        position: relative;
        display: grid;
        place-items: center;
        overflow: hidden;
        block-size: 18rem;
        border-radius: var(--_radius);
        touch-action: none;
        background: var(--_surface);
      }
      :host([framed]) .stage {
        border: 6px solid var(--_border);
        box-shadow: 0 0.5rem 1.5rem
          color-mix(in srgb, currentColor 30%, transparent);
      }
      .picture {
        position: relative;
        inline-size: 100%;
        block-size: 100%;
      }
      .picture > img {
        inline-size: 100%;
        block-size: 100%;
        user-select: none;
        -webkit-user-drag: none;
      }
      :host([transition='fade']) .picture > img {
        animation: fade 0.3s;
      }
      :host([transition='slide']) .picture > img {
        animation: slide 0.3s;
      }
      @keyframes fade {
        from {
          opacity: 0;
        }
      }
      @keyframes slide {
        from {
          translate: 2rem;
          opacity: 0;
        }
      }
      .ambient {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
        filter: blur(2rem);
        opacity: 0.6;
      }
      .bar,
      .thumbs,
      .marks {
        display: flex;
        flex-wrap: wrap;
        gap: var(--_gap);
        align-items: center;
      }
      .thumbs {
        flex-wrap: nowrap;
        overflow-x: auto;
      }
      .thumbs button,
      .sheet button {
        padding: 2px;
        flex: none;
      }
      .thumbs img {
        inline-size: 4rem;
        block-size: 3rem;
        object-fit: cover;
        display: block;
      }
      .sheet {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(7rem, 1fr));
        gap: var(--_gap);
        max-block-size: 18rem;
        overflow: auto;
      }
      .sheet img {
        inline-size: 100%;
        aspect-ratio: 4 / 3;
        object-fit: cover;
      }
      [aria-current='true'],
      [aria-pressed='true'] {
        border: 2px solid var(--_accent);
      }
      .note {
        position: absolute;
        border: 2px solid var(--_accent);
        min-inline-size: 1rem;
        min-block-size: 1rem;
        border-radius: 0.25rem;
        padding: 0;
        background: transparent;
      }
      .map {
        position: absolute;
        inset-inline-end: 0.5rem;
        inset-block-end: 0.5rem;
        inline-size: 6rem;
        border: 1px solid var(--_border);
      }
      .map img {
        display: block;
        inline-size: 100%;
      }
      .map span {
        position: absolute;
        border: 2px solid var(--_accent);
      }
      .mark {
        position: absolute;
        inset-block-end: 0.5rem;
        inset-inline-start: 0.5rem;
        opacity: 0.7;
        pointer-events: none;
      }
      .menu {
        position: absolute;
        display: flex;
        flex-direction: column;
        background: var(--_surface);
        border: 1px solid var(--_border);
      }
      :host([mode='page']) .stage {
        block-size: 80vh;
      }
      :host([mode='lightbox'][open]) {
        position: fixed;
        inset: 0;
        z-index: 1000;
        background: var(--_surface, Canvas);
        padding: 1rem;
        overflow: auto;
      }
      :host([mode='lightbox']:not([open])) {
        display: none;
      }
      @container (max-width: 22rem) {
        .stage {
          block-size: 12rem;
        }
      }
    `,
  ];

  declare items: WarImageViewerItem[];
  declare index: number;
  declare fit: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';
  declare background: string;
  declare framed: boolean;
  /** Reserves space, such as `16/9`. */
  declare ratio: string;
  declare ambient: boolean;
  declare rendering: 'auto' | 'pixelated';
  declare zoom: number;
  declare minZoom: number;
  declare maxZoom: number;
  declare zoomLevels: string;
  declare keepView: boolean;
  declare minimap: boolean;
  declare transition: '' | 'fade' | 'slide';
  declare loop: boolean;
  declare thumbnails: boolean;
  declare grid: boolean;
  declare playing: boolean;
  declare interval: number;
  declare preload: number;
  /** Keeps the position in the URL hash under this key. */
  declare hashKey: string;
  declare filter: string;
  declare sort: '' | 'name' | 'date' | 'rating';
  declare album: string;
  declare toolbar: 'top' | 'bottom' | 'none';
  declare tools: string;
  declare info: boolean;
  declare watermark: string;
  declare contextMenu: boolean;
  declare mode: 'inline' | 'lightbox' | 'page';
  declare open: boolean;
  /** Lets users mark, reorder, add and delete. */
  declare editable: boolean;
  declare annotating: boolean;
  /** CSS filter, such as `brightness(1.2)`. */
  declare adjust: string;
  declare protect: boolean;
  /** Shows photos upright using their stored orientation; false shows them as stored. */
  declare respectOrientation: boolean;
  /** Shows coordinates and colour under the pointer. */
  declare inspector: boolean;
  /** Draws a pixel grid when the picture is enlarged past 8 screen pixels per pixel. */
  declare pixelGrid: boolean;
  declare permissions: WarImageViewerPermissions | null;
  declare shareInfo: WarImageViewerShareInfo | null;
  /** Fields of the metadata list, such as `format size camera location`; empty hides the list. */
  declare metadataFields: string;
  /** Hides camera, time and location before sharing. */
  declare hidePrivate: boolean;
  /** A tiled picture; replaces the single image. */
  declare tiles: WarTileSource | null;
  declare editor: boolean;
  /** Ratio of the crop, such as `1` or `16/9`. */
  declare cropRatio: string;
  /** Straightening angle in degrees. */
  declare straighten: number;
  /** Local timings panel; off unless asked. */
  declare diagnosticsPanel: boolean;
  declare private metadata: [string, string][] | null;
  declare private pixel: {
    x: number;
    y: number;
    hex: string;
    css: string;
  } | null;
  declare private edited: { url: string; width: number; height: number } | null;
  declare private duplicateGroups: string[][] | null;
  declare private tileWindow: { level: number; tiles: WarTile[] } | null;
  private readonly tileCache = new TileCache<string>(64);
  private metadataFor = '';
  /** Notes added by users, by image address. */
  declare notes: Record<string, WarImageViewerNote[]>;
  declare marks: Record<string, WarImageViewerMark>;
  declare private broken: Record<string, boolean>;
  declare ready: boolean;
  declare private view: WarImageViewerView;
  declare private menu: { x: number; y: number } | null;

  private readonly pointers = new Map<number, [number, number]>();

  constructor() {
    super();
    this.items = [];
    this.index = 0;
    this.fit = 'contain';
    this.background = '';
    this.framed = false;
    this.ratio = '';
    this.ambient = false;
    this.rendering = 'auto';
    this.zoom = 1;
    this.minZoom = 1;
    this.maxZoom = 8;
    this.zoomLevels = '1 1.5 2 3 4 6 8';
    this.keepView = false;
    this.minimap = false;
    this.transition = '';
    this.loop = false;
    this.thumbnails = false;
    this.grid = false;
    this.playing = false;
    this.interval = 3000;
    this.preload = 1;
    this.hashKey = '';
    this.filter = '';
    this.sort = '';
    this.album = '';
    this.toolbar = 'bottom';
    this.tools = 'previous next zoom-out zoom-in fit rotate';
    this.info = false;
    this.watermark = '';
    this.contextMenu = false;
    this.mode = 'inline';
    this.open = false;
    this.editable = false;
    this.annotating = false;
    this.adjust = '';
    this.protect = false;
    this.respectOrientation = true;
    this.inspector = false;
    this.pixelGrid = false;
    this.permissions = null;
    this.shareInfo = null;
    this.metadataFields = '';
    this.hidePrivate = false;
    this.tiles = null;
    this.editor = false;
    this.cropRatio = '1';
    this.straighten = 0;
    this.diagnosticsPanel = false;
    this.metadata = null;
    this.pixel = null;
    this.edited = null;
    this.duplicateGroups = null;
    this.tileWindow = null;
    this.notes = {};
    this.marks = {};
    this.broken = {};
    this.ready = false;
    this.view = { ...home };
    this.menu = null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const saved = this.load<{
      index: number;
      marks: Record<string, WarImageViewerMark>;
    } | null>(null);
    if (saved) {
      this.index = saved.index;
      this.marks = saved.marks;
    }
    // Server markup: plain <img> children become the items, so the page shows
    // pictures before scripts run and the viewer takes over without a mismatch.
    if (!this.items.length) {
      const pictures = [
        ...this.querySelectorAll<HTMLImageElement>(':scope > img'),
      ];
      if (pictures.length)
        this.items = pictures.map((img) => ({
          src: img.getAttribute('src') ?? '',
          alt: img.getAttribute('alt') ?? undefined,
          caption: img.getAttribute('data-caption') ?? undefined,
        }));
    }
    const win = this.ownerDocument.defaultView;
    const fromHash = () => {
      if (!this.hashKey) return;
      const found = new RegExp(`${this.hashKey}=(\\d+)`).exec(
        win!.location.hash,
      );
      if (found) this.go(Number(found[1]) - 1);
    };
    win?.addEventListener('hashchange', fromHash);
    this.disposables.add(() =>
      win?.removeEventListener('hashchange', fromHash),
    );
    queueMicrotask(fromHash);
  }

  /** Images after album, filter, sorting and deletion. */
  get shown(): WarImageViewerItem[] {
    const source = this.adapt<WarImageViewerItem[]>(this.items, this.items);
    const wanted = this.filter.toLocaleLowerCase(this.language);
    const list = source.filter((item) => {
      const mark = this.marks[item.src];
      const text = [
        item.alt,
        item.caption,
        ...(item.tags ?? []),
        ...(mark?.tags ?? []),
      ]
        .join(' ')
        .toLocaleLowerCase(this.language);
      return (
        !mark?.deleted &&
        (!this.album || item.album === this.album) &&
        (!wanted || text.includes(wanted))
      );
    });
    if (this.sort === 'rating')
      list.sort(
        (a, b) =>
          (this.marks[b.src]?.rating ?? 0) - (this.marks[a.src]?.rating ?? 0),
      );
    else if (this.sort) {
      const key = this.sort === 'name' ? 'alt' : 'date';
      const collator = new Intl.Collator(this.language, { numeric: true });
      list.sort((a, b) => collator.compare(a[key] ?? '', b[key] ?? ''));
    }
    return list;
  }

  /** The image on screen. */
  get current(): WarImageViewerItem | undefined {
    return this.shown[this.index];
  }

  go(index: number): boolean {
    const count = this.shown.length;
    if (!count) return false;
    const next = this.loop
      ? (index + count) % count
      : Math.min(count - 1, Math.max(0, index));
    if (next === this.index) return false;
    this.index = next;
    if (!this.keepView) this.reset();
    this.ready = false;
    this.count('navigate');
    const name = this.current?.alt ?? '';
    this.remember(name);
    this.speak(this.text('viewerPosition', { index: next + 1, count, name }));
    if (this.hashKey)
      this.ownerDocument.defaultView?.history.replaceState(
        null,
        '',
        `#${this.hashKey}=${next + 1}`,
      );
    this.save();
    this.send('change', { index: next });
    return true;
  }

  next(): boolean {
    return this.go(this.index + 1);
  }

  previous(): boolean {
    return this.go(this.index - 1);
  }

  private save(): void {
    this.store({ index: this.index, marks: this.marks });
  }

  getView(): WarImageViewerView {
    return { ...this.view, zoom: this.zoom };
  }

  setView(next: Partial<WarImageViewerView>): void {
    const zoom = Math.min(
      this.maxZoom,
      Math.max(this.minZoom, next.zoom ?? this.zoom),
    );
    const view = { ...this.view, ...next, zoom };
    if (zoom <= 1) view.x = view.y = 0;
    const changed = zoom !== this.zoom;
    this.zoom = zoom;
    this.view = view;
    if (changed)
      this.speak(
        this.text('viewerZoomed', { percent: Math.round(zoom * 100) }),
        'verbose',
      );
    this.send('zoom', view);
  }

  zoomBy(direction: 1 | -1): void {
    const levels = this.zoomLevels.split(/\s+/).map(Number);
    const next =
      direction > 0
        ? levels.find((n) => n > this.zoom + 0.001)
        : levels.reverse().find((n) => n < this.zoom - 0.001);
    this.setView({
      zoom: next ?? (direction > 0 ? this.maxZoom : this.minZoom),
    });
  }

  /** Centres a point of the image, given as fractions, at a zoom. */
  zoomTo(x: number, y: number, zoom: number): void {
    const box = this.shadowRoot?.querySelector('.stage');
    const width = box?.clientWidth ?? 0;
    const height = box?.clientHeight ?? 0;
    this.setView({
      zoom,
      x: (0.5 - x) * width * zoom,
      y: (0.5 - y) * height * zoom,
    });
  }

  rotate(degrees = 90): void {
    this.setView({ rotation: (this.view.rotation + degrees) % 360 });
  }

  flip(axis: 'x' | 'y' = 'x'): void {
    this.setView(
      axis === 'x' ? { flipX: !this.view.flipX } : { flipY: !this.view.flipY },
    );
  }

  reset(): void {
    this.zoom = 1;
    this.view = { ...home };
  }

  play(): void {
    this.playing = true;
  }

  pause(): void {
    this.playing = false;
  }

  /** Changes selection, favourite, rating, flag, tags, comments or deletion. */
  mark(change: WarImageViewerMark, src = this.current?.src): void {
    if (!src) return;
    this.marks = { ...this.marks, [src]: { ...this.marks[src], ...change } };
    this.save();
    this.send('mark', { src, ...change });
  }

  get selection(): WarImageViewerItem[] {
    return this.items.filter((item) => this.marks[item.src]?.selected);
  }

  /** Moves an image to another place in the set. */
  move(from: number, to: number): void {
    const next = [...this.items];
    const [item] = next.splice(from, 1);
    if (!item) return;
    next.splice(to, 0, item);
    this.items = next;
    this.send('mark', { order: next.map((i) => i.src) });
  }

  /** Adds local files; they stay in the browser. */
  addFiles(files: Iterable<File>): void {
    const added = [...files]
      .filter((file) => file.type.startsWith('image/'))
      .map((file) => ({ src: URL.createObjectURL(file), alt: file.name }));
    this.items = [...this.items, ...added];
  }

  addNote(note: WarImageViewerNote): void {
    const src = this.current?.src;
    if (!src) return;
    this.notes = { ...this.notes, [src]: [...(this.notes[src] ?? []), note] };
    this.send('annotate', { src, note });
  }

  private action(name: 'download' | 'print' | 'share'): boolean {
    const item = this.current;
    if (!item || this.protect || this.permissions?.[name] === false)
      return false;
    if (!this.send('action', { name, src: item.src }, true)) return false;
    return true;
  }

  download(src = this.current?.src): void {
    if (!src || !this.action('download')) return;
    const link = this.ownerDocument.createElement('a');
    link.href = src;
    link.download = this.current?.alt || 'image';
    link.click();
  }

  /** Prints the given images, one per page. */
  print(items = this.current ? [this.current] : []): void {
    if (!this.action('print')) return;
    const win = this.ownerDocument.defaultView?.open('', '_blank');
    if (!win) return;
    for (const item of items) {
      const figure = win.document.createElement('figure');
      figure.style.breakAfter = 'page';
      const image = win.document.createElement('img');
      image.src = new URL(item.src, this.ownerDocument.baseURI).href;
      image.style.maxWidth = '100%';
      const caption = win.document.createElement('figcaption');
      caption.textContent = item.caption ?? item.alt ?? '';
      figure.append(image, caption);
      win.document.body.append(figure);
    }
    win.addEventListener('load', () => win.print?.());
    win.document.close();
  }

  async share(): Promise<string> {
    const item = this.current;
    if (!item || !this.action('share')) return '';
    const url = new URL(item.src, this.ownerDocument.baseURI).href;
    const nav = this.ownerDocument.defaultView?.navigator;
    if (nav?.share) await nav.share({ url }).catch(() => {});
    else await nav?.clipboard?.writeText(url).catch(() => {});
    return url;
  }

  async toggleFullscreen(): Promise<void> {
    const doc = this.ownerDocument;
    if (doc.fullscreenElement) await doc.exitFullscreen();
    else await this.requestFullscreen?.().catch(() => {});
  }

  /** Reads what the file says about itself, locally. Camera, time and location come from EXIF. */
  async readMetadata(src = this.current?.src): Promise<WarImageMetadata> {
    if (!src) return {};
    const meta: WarImageMetadata = {};
    try {
      const response = await fetch(src);
      const buffer = await response.arrayBuffer();
      meta.bytes = buffer.byteLength;
      meta.format =
        sniffFormat(new Uint8Array(buffer)) ??
        response.headers.get('content-type') ??
        undefined;
      Object.assign(meta, readExif(buffer));
    } catch {
      // Some sources cannot be read as data; the picture itself still gives its size.
    }
    const size = await this.measure(src);
    if (size) {
      meta.width = size.width;
      meta.height = size.height;
    }
    return meta;
  }

  private measure(
    src: string,
  ): Promise<{ width: number; height: number } | null> {
    const Img = this.ownerDocument.defaultView?.Image;
    if (!Img) return Promise.resolve(null);
    return new Promise((resolve) => {
      const image = new Img();
      image.onload = () =>
        resolve({ width: image.naturalWidth, height: image.naturalHeight });
      image.onerror = () => resolve(null);
      image.src = src;
    });
  }

  private async loadMetadata(): Promise<void> {
    const src = this.current?.src;
    if (!src || !this.metadataFields) return;
    this.metadataFor = src;
    const meta = await this.readMetadata(src);
    if (this.metadataFor !== src) return;
    this.metadata = pickMetadata(
      meta,
      this.metadataFields.split(/[\s,]+/).filter(Boolean),
      this.hidePrivate,
    );
  }

  private async pixels(
    src: string,
    size = 8,
  ): Promise<Uint8ClampedArray | null> {
    const doc = this.ownerDocument;
    const image = doc.createElement('img');
    image.crossOrigin = 'anonymous';
    const loaded = new Promise<boolean>((resolve) => {
      image.onload = () => resolve(true);
      image.onerror = () => resolve(false);
    });
    image.src = src;
    if (!(await loaded)) return null;
    const canvas = doc.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return null;
    context.drawImage(image, 0, 0, size, size);
    try {
      return context.getImageData(0, 0, size, size).data;
    } catch {
      return null;
    }
  }

  /**
   * Finds exact and near duplicates among the images, locally. `threshold` is
   * the share of equal hash bits (0 to 1). Images are read in steps of `step`
   * so the page stays responsive; `war-progress` reports each step.
   */
  async findDuplicates(
    options: { threshold?: number; step?: number } = {},
  ): Promise<string[][]> {
    const { threshold = 0.95, step = 4 } = options;
    const list = this.shown;
    const hashes: string[] = [];
    const known: number[] = [];
    for (let i = 0; i < list.length; i++) {
      const data = await this.pixels(list[i]!.src);
      if (data) {
        hashes.push(averageHash(data));
        known.push(i);
      }
      if ((i + 1) % step === 0 || i === list.length - 1) {
        this.send('progress', { done: i + 1, total: list.length });
        this.speak(
          this.text('viewerProgress', { done: i + 1, total: list.length }),
          'minimal',
        );
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }
    const groups = groupSimilar(hashes, threshold).map((g) =>
      g.map((at) => list[known[at]!]!.src),
    );
    this.duplicateGroups = groups;
    this.send('duplicates', { groups });
    return groups;
  }

  /** A presentation-ready page of the shown images and their captions, built locally. */
  exportSlides(layout: WarSlideLayout = 'one-per-page'): string {
    const html = slidesHtml(
      this.shown.map((item) => ({
        ...item,
        src: new URL(item.src, this.ownerDocument.baseURI).href,
      })),
      layout,
      this.label || 'Slides',
    );
    this.send('export', { layout, count: this.shown.length });
    return html;
  }

  /**
   * Straightens and crops the shown image into a new picture. The original
   * is not touched; the result is a PNG made in the browser.
   */
  async editImage(
    options: { ratio?: string | number; angle?: number } = {},
  ): Promise<{
    blob: Blob;
    url: string;
    width: number;
    height: number;
  } | null> {
    const src = this.current?.src;
    if (!src || this.permissions?.edit === false) return null;
    const doc = this.ownerDocument;
    const image = doc.createElement('img');
    image.crossOrigin = 'anonymous';
    const loaded = new Promise<boolean>((resolve) => {
      image.onload = () => resolve(true);
      image.onerror = () => resolve(false);
    });
    image.src = src;
    if (!(await loaded)) return null;
    const angle = ((options.angle ?? this.straighten) * Math.PI) / 180;
    const crop = cropRect(
      image.naturalWidth,
      image.naturalHeight,
      options.ratio ?? this.cropRatio,
    );
    const canvas = doc.createElement('canvas');
    canvas.width = crop.width;
    canvas.height = crop.height;
    const context = canvas.getContext('2d');
    if (!context) return null;
    context.translate(crop.width / 2, crop.height / 2);
    context.rotate(angle);
    context.drawImage(
      image,
      -(crop.x + crop.width / 2),
      -(crop.y + crop.height / 2),
    );
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png'),
    );
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    if (this.edited) URL.revokeObjectURL(this.edited.url);
    this.edited = { url, width: crop.width, height: crop.height };
    this.send('edit', { src, width: crop.width, height: crop.height, url });
    return { blob, url, width: crop.width, height: crop.height };
  }

  /** Colour of the pixel at image coordinates, or null when the browser blocks reading it. */
  readPixel(
    x: number,
    y: number,
  ): { x: number; y: number; hex: string; css: string } | null {
    const image =
      this.renderRoot.querySelector<HTMLImageElement>('.picture > img');
    if (!image?.naturalWidth) return null;
    const canvas = this.ownerDocument.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return null;
    try {
      context.drawImage(image, Math.floor(x), Math.floor(y), 1, 1, 0, 0, 1, 1);
      return {
        x: Math.floor(x),
        y: Math.floor(y),
        ...pixelText(context.getImageData(0, 0, 1, 1).data),
      };
    } catch {
      return null;
    }
  }

  private inspect(event: PointerEvent): void {
    if (!this.inspector) return;
    const image =
      this.renderRoot.querySelector<HTMLImageElement>('.picture > img');
    if (!image?.naturalWidth) return;
    const box = image.getBoundingClientRect();
    const scale = Math.min(
      box.width / image.naturalWidth,
      box.height / image.naturalHeight,
    );
    const shownW = image.naturalWidth * scale;
    const shownH = image.naturalHeight * scale;
    const x = (event.clientX - box.left - (box.width - shownW) / 2) / scale;
    const y = (event.clientY - box.top - (box.height - shownH) / 2) / scale;
    if (x < 0 || y < 0 || x >= image.naturalWidth || y >= image.naturalHeight) {
      this.pixel = null;
      return;
    }
    this.pixel = this.readPixel(x, y) ?? {
      x: Math.floor(x),
      y: Math.floor(y),
      hex: '',
      css: '',
    };
  }

  /** Tiles and level that cover what is on screen now. */
  private updateTiles(): void {
    const source = this.tiles;
    const stage = this.renderRoot.querySelector<HTMLElement>('.stage');
    if (!source || !stage) return;
    const w = stage.clientWidth || this.hostWidth || 600;
    const h = stage.clientHeight || 288;
    const aspect = source.width / source.height;
    const shownW = Math.min(w, h * aspect);
    const shownH = shownW / aspect;
    const z = this.zoom;
    const win = {
      x0: Math.max(0, 0.5 + (-w / 2 - this.view.x) / (z * shownW)),
      x1: Math.min(1, 0.5 + (w / 2 - this.view.x) / (z * shownW)),
      y0: Math.max(0, 0.5 + (-h / 2 - this.view.y) / (z * shownH)),
      y1: Math.min(1, 0.5 + (h / 2 - this.view.y) / (z * shownH)),
    };
    const level = levelFor(source, shownW, z);
    const last = tileLevels(source) - 1;
    const wanted = [
      ...visibleTiles(source, last, { x0: 0, y0: 0, x1: 1, y1: 1 }),
      ...(level < last ? visibleTiles(source, level, win) : []),
    ];
    // Memory stays bounded: the cache keeps the most recent tile addresses only.
    for (const tile of wanted) this.tileCache.set(tile.url, tile.url);
    const next = { level, tiles: wanted.slice(0, 96) };
    const same =
      this.tileWindow?.level === level &&
      this.tileWindow.tiles.map((t) => t.url).join() ===
        next.tiles.map((t) => t.url).join();
    if (same) return;
    const changedLevel = this.tileWindow?.level !== level;
    this.tileWindow = next;
    if (changedLevel)
      this.speak(
        this.text('viewerTileLevel', {
          zoom: z.toFixed(1),
          level: last - level + 1,
        }),
        'minimal',
      );
  }

  /** Named combinations for screenshot and accessibility checks. */
  static readonly referenceStates: Record<string, Record<string, unknown>> = {
    default: {},
    zoomed: { zoom: 2 },
    thumbnails: { thumbnails: true },
    grid: { grid: true },
    info: { info: true },
    editable: { editable: true },
    protected: { protect: true },
    'view only': {
      permissions: { download: false, print: false, share: false },
    },
    inspector: { inspector: true, zoom: 4 },
    rtl: { dir: 'rtl' },
  };

  /** Local timings and warnings. Nothing is sent anywhere. */
  diagnostics(): {
    renders: number;
    lastRenderMs: number;
    withinBudget: boolean;
    images: number;
    broken: number;
    warnings: string[];
  } {
    const warnings: string[] = [];
    const broken = Object.keys(this.broken).filter(
      (k) => this.broken[k],
    ).length;
    if (broken) warnings.push(`${broken} image(s) failed to load`);
    if (!this.getDiagnostics().withinBudget)
      warnings.push('The last render was over budget');
    return {
      ...this.getDiagnostics(),
      images: this.items.length,
      broken,
      warnings,
    };
  }

  getState() {
    return {
      index: this.index,
      count: this.shown.length,
      ...this.getView(),
      playing: this.playing,
      selected: this.selection.length,
    };
  }

  override asText(): string[] {
    const list = this.shown;
    return list.map((item, i) =>
      this.text('viewerPosition', {
        index: i + 1,
        count: list.length,
        name: [item.alt, item.caption].filter(Boolean).join(', '),
      }),
    );
  }

  protected override get defaultKeys(): Record<string, string> {
    return {
      'Arrow keys': this.text('viewerKeyMove'),
      '+ -': this.text('viewerKeyZoom'),
      '0': this.text('viewerKeyReset'),
      r: this.text('viewerKeyRotate'),
    };
  }

  private readonly key = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const step = this.direction === 'rtl' ? -1 : 1;
    const arrows: Record<string, [number, number]> = {
      ArrowLeft: [1, 0],
      ArrowRight: [-1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
    };
    const pan = arrows[event.key];
    if (pan && this.zoom > 1)
      this.setView({
        x: this.view.x + pan[0] * 40,
        y: this.view.y + pan[1] * 40,
      });
    else if (event.key === 'ArrowRight') this.go(this.index + step);
    else if (event.key === 'ArrowLeft') this.go(this.index - step);
    else if (event.key === 'Home') this.go(0);
    else if (event.key === 'End') this.go(this.shown.length - 1);
    else if (event.key === '+' || event.key === '=') this.zoomBy(1);
    else if (event.key === '-') this.zoomBy(-1);
    else if (event.key === '0') this.reset();
    else if (event.key === 'r') this.rotate();
    else if (event.key === 'Escape') {
      this.menu = null;
      this.open = false;
    } else return;
    event.preventDefault();
  };

  private down(event: PointerEvent): void {
    if (this.annotating) {
      const box = (event.currentTarget as Element).getBoundingClientRect();
      this.addNote({
        x: (event.clientX - box.left) / (box.width || 1),
        y: (event.clientY - box.top) / (box.height || 1),
        text: String(Object.values(this.notes).flat().length + 1),
      });
      return;
    }
    this.pointers.set(event.pointerId, [event.clientX, event.clientY]);
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
  }

  private drag(event: PointerEvent): void {
    const from = this.pointers.get(event.pointerId);
    if (!from) return;
    const now: [number, number] = [event.clientX, event.clientY];
    const other = [...this.pointers].find(
      ([id]) => id !== event.pointerId,
    )?.[1];
    if (other) {
      const before = Math.hypot(from[0] - other[0], from[1] - other[1]);
      const after = Math.hypot(now[0] - other[0], now[1] - other[1]);
      if (before) this.setView({ zoom: this.zoom * (after / before) });
    } else if (this.zoom > 1)
      this.setView({
        x: this.view.x + now[0] - from[0],
        y: this.view.y + now[1] - from[1],
      });
    else if (Math.abs(now[0] - from[0]) > 60) {
      // A swipe on a fitted image changes it.
      this.pointers.clear();
      this.go(this.index + (now[0] < from[0] ? 1 : -1));
      return;
    } else return;
    this.pointers.set(event.pointerId, now);
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('zoom') && this.zoom !== this.view.zoom)
      this.view = { ...this.view, zoom: this.zoom };
    const count = this.shown.length;
    if (count && this.index >= count) this.index = count - 1;
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (
      changed.has('index') ||
      changed.has('items') ||
      changed.has('metadataFields') ||
      changed.has('hidePrivate')
    )
      void this.loadMetadata();
    if (this.tiles) this.updateTiles();
    if (changed.has('playing') || changed.has('index')) {
      if (this.playing)
        this.later(
          'slide',
          () => {
            const last = this.index >= this.shown.length - 1;
            if (!this.go(last ? 0 : this.index + 1)) this.playing = false;
          },
          this.interval,
        );
      else this.cancelLater('slide');
    }
  }

  private button(name: string) {
    const actions: Record<string, [string, () => unknown]> = {
      previous: ['viewerPrevious', () => this.previous()],
      next: ['viewerNext', () => this.next()],
      'zoom-in': ['viewerZoomIn', () => this.zoomBy(1)],
      'zoom-out': ['viewerZoomOut', () => this.zoomBy(-1)],
      fit: ['viewerFit', () => this.reset()],
      actual: ['viewerActual', () => (this.fit = 'none')],
      rotate: ['viewerRotate', () => this.rotate()],
      flip: ['viewerFlip', () => this.flip()],
      thumbs: ['viewerThumbs', () => (this.thumbnails = !this.thumbnails)],
      grid: ['viewerGrid', () => (this.grid = !this.grid)],
      play: [
        this.playing ? 'viewerPause' : 'viewerPlay',
        () => (this.playing = !this.playing),
      ],
      fullscreen: ['viewerFullscreen', () => this.toggleFullscreen()],
      download: ['viewerDownload', () => this.download()],
      print: ['viewerPrint', () => this.print()],
      share: ['viewerShare', () => this.share()],
      info: ['viewerInfo', () => (this.info = !this.info)],
      keys: ['viewerKeys', () => (this.showKeymap = !this.showKeymap)],
      close: ['viewerClose', () => (this.open = false)],
    };
    const action = actions[name];
    if (!action) return html`<slot name=${`tool-${name}`}></slot>`;
    const permission =
      this.permissions?.[name as 'download' | 'print' | 'share'];
    const off =
      (this.protect || permission === false) &&
      ['download', 'print', 'share'].includes(name);
    return html`<button
      type="button"
      data-tool=${name}
      ?disabled=${off}
      aria-describedby=${off ? 'permission-note' : nothing}
      @click=${() => void action[1]()}
    >
      ${this.text(action[0])}
    </button>`;
  }

  private renderBar() {
    return html`<div
      class="bar"
      part="toolbar"
      role="toolbar"
      aria-label=${this.label || this.text('viewerLabel')}
    >
      ${this.tools.split(/\s+/).map((name) => this.button(name))}
      <span part="counter"
        >${this.format(this.index + 1)} /
        ${this.format(this.shown.length)}</span
      >
    </div>`;
  }

  private renderNotes(item: WarImageViewerItem) {
    const notes = [...(item.regions ?? []), ...(this.notes[item.src] ?? [])];
    return notes.map(
      (note, i) =>
        html`<button
          type="button"
          class="note"
          part="note"
          title=${note.text}
          aria-label=${this.text('viewerPin', { index: i + 1, text: note.text })}
          style=${styleMap({
            insetInlineStart: `${note.x * 100}%`,
            insetBlockStart: `${note.y * 100}%`,
            inlineSize: `${(note.width ?? 0) * 100}%`,
            blockSize: `${(note.height ?? 0) * 100}%`,
          })}
          @pointerdown=${(e: Event) => e.stopPropagation()}
          @click=${() => this.speak(note.text, 'minimal')}
        ></button>`,
    );
  }

  private renderStage(item: WarImageViewerItem) {
    const v = this.view;
    const src = this.broken[item.src] ? item.fallback : item.src;
    return html`<div
      class="stage"
      part="stage"
      role="group"
      tabindex="0"
      aria-label=${`${this.label || this.text('viewerLabel')}. ${this.text(
        'viewerPosition',
        {
          index: this.index + 1,
          count: this.shown.length,
          name: item.alt ?? '',
        },
      )}`}
      aria-busy=${!this.ready}
      style=${styleMap({
        background: this.background || undefined,
        aspectRatio: this.ratio || undefined,
        blockSize: this.ratio ? 'auto' : undefined,
      })}
      @keydown=${this.key}
      @wheel=${(event: WheelEvent) => {
        event.preventDefault();
        this.zoomBy(event.deltaY < 0 ? 1 : -1);
      }}
      @dblclick=${() => (this.zoom > 1 ? this.reset() : this.setView({ zoom: 2 }))}
      @pointerdown=${(e: PointerEvent) => this.down(e)}
      @pointermove=${(e: PointerEvent) => {
        this.drag(e);
        this.inspect(e);
      }}
      @pointerup=${(e: PointerEvent) => this.pointers.delete(e.pointerId)}
      @pointercancel=${(e: PointerEvent) => this.pointers.delete(e.pointerId)}
      @contextmenu=${(event: MouseEvent) => {
        if (this.protect) return event.preventDefault();
        if (!this.contextMenu) return;
        event.preventDefault();
        const box = (event.currentTarget as Element).getBoundingClientRect();
        this.menu = {
          x: event.clientX - box.left,
          y: event.clientY - box.top,
        };
      }}
    >
      ${this.ambient && src ? html`<img class="ambient" part="ambient" src=${src} alt="" />` : nothing}
      <div
        class="picture"
        style=${styleMap({
          transform: `translate(${v.x}px, ${v.y}px) scale(${this.zoom}) rotate(${v.rotation}deg) scale(${v.flipX ? -1 : 1}, ${v.flipY ? -1 : 1})`,
          transition:
            this.motion === 'reduce' || this.pointers.size
              ? 'none'
              : 'transform 0.2s ease-out',
        })}
      >
        ${
          this.tiles
            ? this.renderTiles(this.tiles)
            : src
              ? html`<img
                  part="image"
                  src=${src}
                  srcset=${item.srcset ?? nothing}
                  sizes=${item.srcset ? '(min-width: 40rem) 40rem, 100vw' : nothing}
                  alt=${item.alt ?? ''}
                  draggable="false"
                  style=${styleMap({
                    objectFit: this.fit,
                    imageRendering: this.rendering,
                    imageOrientation: this.respectOrientation
                      ? 'from-image'
                      : 'none',
                    filter: this.adjust || undefined,
                  })}
                  @load=${() => (this.ready = true)}
                  @error=${() => {
                    this.broken = { ...this.broken, [item.src]: true };
                    this.send('error', { message: item.src });
                  }}
                />`
              : html`<p role="alert" part="broken">
                  <slot name="broken">${this.text('viewerBroken')}</slot>
                </p>`
        }
        ${this.renderNotes(item)}
        ${
          this.pixelGrid && this.zoom >= 4
            ? html`<div
                class="pixel-grid"
                part="pixel-grid-lines"
                aria-hidden="true"
                style=${styleMap({
                  position: 'absolute',
                  inset: '0',
                  pointerEvents: 'none',
                  backgroundImage:
                    `linear-gradient(to right, ${'rgb'}(0 0 0 / 0.35) 1px, transparent 1px), linear-gradient(to bottom, ${'rgb'}(0 0 0 / 0.35) 1px, transparent 1px)`,
                  backgroundSize: `${this.zoom}px ${this.zoom}px`,
                })}
              ></div>`
            : nothing
        }
      </div>
      ${
        !this.ready && src
          ? html`<span part="placeholder" role="status"
              >${this.text('kitLoading')}</span
            >`
          : nothing
      }
      ${this.watermark ? html`<span class="mark" part="watermark">${this.watermark}</span>` : nothing}
      <slot name="overlay"></slot>
      ${
        this.minimap && this.zoom > 1 && src
          ? html`<div
              class="map"
              part="minimap"
              aria-label=${this.text('viewerMap')}
            >
              <img src=${src} alt="" />
              <span
                style=${styleMap({
                  width: `${100 / this.zoom}%`,
                  height: `${100 / this.zoom}%`,
                  left: `${50 - 50 / this.zoom - (v.x / this.zoom / (this.hostWidth || 600)) * 100}%`,
                  top: `${50 - 50 / this.zoom - (v.y / this.zoom / 288) * 100}%`,
                })}
              ></span>
            </div>`
          : nothing
      }
      ${
        this.menu
          ? html`<div
              class="menu"
              part="menu"
              style="left:${this.menu.x}px;top:${this.menu.y}px"
              @pointerdown=${(e: Event) => e.stopPropagation()}
              @click=${() => (this.menu = null)}
            >
              ${['rotate', 'flip', 'download', 'share'].map((n) => this.button(n))}
            </div>`
          : nothing
      }
    </div>`;
  }

  private renderMarks(item: WarImageViewerItem) {
    const mark = this.marks[item.src] ?? {};
    return html`<div class="marks" part="marks">
      <button
        type="button"
        aria-pressed=${Boolean(mark.selected)}
        @click=${() => this.mark({ selected: !mark.selected })}
      >
        ${this.text('viewerSelect')}
      </button>
      <button
        type="button"
        aria-pressed=${Boolean(mark.favorite)}
        @click=${() => this.mark({ favorite: !mark.favorite })}
      >
        ${this.text('viewerFavorite')}
      </button>
      ${[1, 2, 3, 4, 5].map(
        (n) =>
          html`<button
            type="button"
            aria-label=${this.text('viewerRate', { value: n })}
            @click=${() => this.mark({ rating: n })}
          >
            ${n <= (mark.rating ?? 0) ? '★' : '☆'}
          </button>`,
      )}
      <button type="button" @click=${() => this.mark({ deleted: true })}>
        ${this.text('viewerDelete')}
      </button>
      <input
        part="comment"
        aria-label=${this.text('viewerComment')}
        placeholder=${this.text('viewerComment')}
        @change=${(e: Event) => {
          const input = e.target as HTMLInputElement;
          if (input.value)
            this.mark({ comments: [...(mark.comments ?? []), input.value] });
          input.value = '';
        }}
      />
      ${(mark.comments ?? []).map((c) => html`<q>${this.isolate(c)}</q>`)}
    </div>`;
  }

  private renderTiles(source: WarTileSource) {
    const w = this.tileWindow;
    return html`<div
      class="tiles"
      part="tiles"
      role="img"
      aria-label=${this.current?.alt ?? this.label ?? ''}
      style=${styleMap({
        aspectRatio: `${source.width} / ${source.height}`,
        position: 'relative',
        inlineSize: '100%',
        maxBlockSize: '100%',
        margin: 'auto',
      })}
    >
      ${(w?.tiles ?? []).map(
        (tile) =>
          html`<img
            data-level=${tile.level}
            alt=""
            draggable="false"
            src=${tile.url}
            style=${styleMap({
              position: 'absolute',
              left: `${tile.left * 100}%`,
              top: `${tile.top * 100}%`,
              width: `${tile.w * 100}%`,
              height: `${tile.h * 100}%`,
              imageRendering: this.rendering,
            })}
          />`,
      )}
    </div>`;
  }

  private renderPanels(item: WarImageViewerItem) {
    const allowed = this.permissions;
    const expired =
      this.shareInfo?.expires && new Date(this.shareInfo.expires) < new Date();
    const off = allowed
      ? (['download', 'print', 'share', 'edit'] as const).filter(
          (k) => allowed[k] === false,
        )
      : [];
    return html`
      ${
        allowed || this.shareInfo
          ? html`<p part="permissions" id="permission-note" role="status">
              ${off.length ? `View only: ${off.join(', ')} off.` : 'Full access.'}
              ${this.shareInfo?.url ? html`<a href=${this.shareInfo.url}>${this.shareInfo.url}</a>` : nothing}
              ${this.shareInfo?.expires ? (expired ? ' Link expired.' : ` Link expires ${this.shareInfo.expires}.`) : nothing}
            </p>`
          : nothing
      }
      ${
        this.inspector
          ? html`<div part="inspector" role="status" aria-live="polite">
              ${
                this.pixel
                  ? html`<span>x ${this.pixel.x}, y ${this.pixel.y}</span> ${
                        this.pixel.hex
                          ? html`<span
                                class="swatch"
                                style=${styleMap({ background: this.pixel.css, display: 'inline-block', inlineSize: '1em', blockSize: '1em', border: '1px solid currentColor' })}
                              ></span>
                              <code>${this.pixel.hex}</code>
                              <code>${this.pixel.css}</code>
                              <button
                                type="button"
                                @click=${() =>
                                  void this.ownerDocument.defaultView?.navigator.clipboard
                                    ?.writeText(this.pixel!.hex)
                                    .catch(() => {})}
                              >
                                Copy
                              </button>`
                          : html`<span
                              >colour unavailable for this source</span
                            >`
                      }`
                  : html`<span>Move the pointer over the image.</span>`
              }
            </div>`
          : nothing
      }
      ${
        this.metadataFields && this.metadata
          ? html`<dl part="metadata" aria-label="Metadata">
              ${
                this.metadata.length
                  ? this.metadata.map(
                      ([k, v]) =>
                        html`<dt>${k}</dt>
                          <dd>${v}</dd>`,
                    )
                  : html`<dd>No metadata</dd>`
              }
            </dl>`
          : nothing
      }
      ${
        this.editor && allowed?.edit !== false
          ? html`<form
              part="editor"
              aria-label="Edit image"
              @submit=${(e: Event) => {
                e.preventDefault();
                void this.editImage();
              }}
            >
              <label
                >Ratio
                <select
                  @change=${(e: Event) =>
                    (this.cropRatio = (e.target as HTMLSelectElement).value)}
                >
                  ${['1', '4/3', '16/9', '3/4'].map(
                    (r) =>
                      html`<option value=${r} ?selected=${r === this.cropRatio}>
                        ${r}
                      </option>`,
                  )}
                </select></label
              >
              <label
                >Straighten
                <input
                  type="range"
                  min="-15"
                  max="15"
                  step="0.5"
                  .value=${String(this.straighten)}
                  @input=${(e: Event) =>
                    (this.straighten = Number(
                      (e.target as HTMLInputElement).value,
                    ))}
                />
              </label>
              <button type="submit">Save as new image</button>
              ${
                this.edited
                  ? html`<img
                      part="edited"
                      src=${this.edited.url}
                      alt="Edited ${item.alt ?? ''} ${this.edited.width} by ${this.edited.height}"
                    />`
                  : nothing
              }
            </form>`
          : nothing
      }
      ${
        this.duplicateGroups
          ? html`<ul part="duplicates" aria-label="Similar images">
              ${
                this.duplicateGroups.length
                  ? this.duplicateGroups.map(
                      (g) =>
                        html`<li>${g.length} similar: ${g.join(', ')}</li>`,
                    )
                  : html`<li>No duplicates found</li>`
              }
            </ul>`
          : nothing
      }
      ${
        this.diagnosticsPanel
          ? html`<details part="diagnostics">
              <summary>Diagnostics (local only)</summary>
              <pre>${JSON.stringify(this.diagnostics(), null, 1)}</pre>
            </details>`
          : nothing
      }
    `;
  }

  private thumb(item: WarImageViewerItem, i: number) {
    return html`<button
      type="button"
      aria-current=${i === this.index}
      aria-label=${item.alt ?? String(i + 1)}
      @click=${() => {
        this.grid = false;
        this.go(i);
      }}
    >
      <img src=${item.thumb ?? item.src} alt="" loading="lazy" />
    </button>`;
  }

  override render() {
    const list = this.shown;
    const status = this.renderStatus(!list.length);
    if (status) return this.kit(status);
    const item = list[this.index]!;
    const ahead = list.slice(this.index + 1, this.index + 1 + this.preload);
    return this.kit(html`
      <slot name="header"></slot>
      ${this.toolbar === 'top' ? this.renderBar() : nothing}
      ${
        this.grid
          ? html`<div class="sheet" part="grid">
              ${list.map((entry, i) => this.thumb(entry, i))}
            </div>`
          : this.renderStage(item)
      }
      ${
        item.caption
          ? html`<div part="caption">
              ${this.isolate(item.caption)}
              ${item.credit ? html`<small>${item.credit}</small>` : nothing}
            </div>`
          : nothing
      }
      ${this.toolbar === 'bottom' ? this.renderBar() : nothing}
      ${this.editable ? this.renderMarks(item) : nothing}
      ${
        this.info
          ? html`<dl part="info">
              ${Object.entries({
                ...(item.alt ? { name: item.alt } : {}),
                ...(item.date
                  ? { date: this.format(new Date(item.date)) }
                  : {}),
                ...(item.tags ? { tags: item.tags.join(', ') } : {}),
                ...item.meta,
              }).map(
                ([key, value]) =>
                  html`<dt>${key}</dt>
                    <dd>${this.isolate(value)}</dd>`,
              )}
            </dl>`
          : nothing
      }
      ${
        this.thumbnails
          ? html`<div class="thumbs" part="thumbs">
              ${list.map((entry, i) => this.thumb(entry, i))}
            </div>`
          : nothing
      }
      <div hidden>
        ${ahead.map((entry) => html`<img data-preload src=${entry.src} alt="" />`)}
      </div>
      ${this.renderPanels(item)} ${this.renderExtras()}
    `);
  }
}

defineWarElement('image-viewer', WarImageViewer);

declare global {
  interface HTMLElementTagNameMap {
    'war-image-viewer': WarImageViewer;
  }
}
