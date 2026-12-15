import { css, html, nothing, svg, type PropertyValues } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import {
  alignGrey,
  classifyChanges,
  greyOf,
  histogram,
  textDiff,
  type WarImageAlignment,
  type WarImageChange,
  type WarImageDiffSource,
  type WarTextChange,
} from './compare-tools.js';
import {
  TileCache,
  coverTiles,
  pickMetadata,
  pixelText,
  readExif,
  sniffFormat,
  type WarImageMetadata,
  type WarTile,
  type WarTileSource,
} from './image-tools.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import {
  diffPixels,
  type WarImageComparerArea,
  type WarImageComparerOptions,
  type WarImageComparerResult,
} from './image-diff.js';
import { en as imageComparerMessages } from '@warlockcode/warui-core/i18n/messages/image-comparer';
import { registerMessages } from '../../base/messages.js';

registerMessages('image-comparer', 'en', imageComparerMessages);

export type WarImageComparerMode =
  'slider' | 'side' | 'overlay' | 'difference' | 'lens' | 'toggle';

export interface WarImageComparerPair {
  before: string;
  after: string;
  name?: string;
  status?: 'approved' | 'rejected';
}

export interface WarImageComparerNote {
  x: number;
  y: number;
  text: string;
}

export interface WarImageComparerView {
  zoom: number;
  x: number;
  y: number;
  rotation: number;
  flip: boolean;
}

const home: WarImageComparerView = {
  zoom: 1,
  x: 0,
  y: 0,
  rotation: 0,
  flip: false,
};

/**
 * Compares two images with a divider, side by side, blended, as a difference
 * or through a lens, and measures what changed in the browser.
 * @tag war-image-comparer
 * @fires war-change - The position changed. Detail: `{ position, cause }`.
 * @fires war-drag-start - Dragging began.
 * @fires war-drag-end - Dragging ended.
 * @fires war-view - Zoom, pan or rotation changed.
 * @fires war-compare - A comparison finished. Detail: the result.
 * @fires war-review - A pair was approved or rejected.
 * @csspart stage - Area holding both images.
 * @csspart divider - The line between the images.
 * @csspart handle - The knob on the divider.
 * @csspart before - First image.
 * @csspart after - Second image.
 * @csspart label - Before and after labels.
 */
export class WarImageComparer extends WarKitElement {
  static readonly suffix = 'image-comparer';

  static override properties = {
    ...WarKitElement.properties,
    beforeSrc: { attribute: 'before-src' },
    afterSrc: { attribute: 'after-src' },
    beforeSrcset: { attribute: 'before-srcset' },
    afterSrcset: { attribute: 'after-srcset' },
    beforeLabel: { attribute: 'before-label' },
    afterLabel: { attribute: 'after-label' },
    caption: {},
    credit: {},
    mode: { reflect: true },
    orientation: { reflect: true },
    position: { type: Number },
    start: { type: Number },
    dividers: { attribute: false },
    snap: {},
    step: { type: Number },
    min: { type: Number },
    max: { type: Number },
    dragMode: { attribute: 'drag-mode' },
    handle: { reflect: true },
    hint: { type: Boolean },
    showValue: { type: Boolean, attribute: 'show-value' },
    swapped: { type: Boolean, reflect: true },
    autoplay: { type: Boolean, reflect: true },
    opacity: { type: Number },
    other: { type: Boolean, reflect: true },
    lensSize: { type: Number, attribute: 'lens-size' },
    fit: {},
    ratio: {},
    offsetX: { type: Number, attribute: 'offset-x' },
    offsetY: { type: Number, attribute: 'offset-y' },
    scale: { type: Number },
    adjust: {},
    lazy: { type: Boolean },
    fallback: {},
    video: { type: Boolean },
    tools: {},
    ruler: { type: Boolean },
    measure: { type: Boolean },
    crosshair: { type: Boolean },
    minimap: { type: Boolean },
    threshold: { type: Number },
    tolerance: { type: Number },
    ignore: { attribute: false },
    heatColor: { attribute: 'heat-color' },
    heatOpacity: { type: Number, attribute: 'heat-opacity' },
    pairs: { attribute: false },
    index: { type: Number },
    thumbnails: { type: Boolean },
    review: { type: Boolean },
    respectOrientation: { type: Boolean, attribute: 'respect-orientation' },
    showMetadata: { type: Boolean, attribute: 'show-metadata' },
    placeholder: {},
    beforePlaceholder: { attribute: 'before-placeholder' },
    afterPlaceholder: { attribute: 'after-placeholder' },
    beforeTiles: { attribute: false },
    afterTiles: { attribute: false },
    showHistogram: { type: Boolean, attribute: 'show-histogram' },
    sampleColor: { type: Boolean, attribute: 'sample-color' },
    detect: {},
    beforeText: { attribute: 'before-text' },
    afterText: { attribute: 'after-text' },
    lightbox: { type: Boolean },
    open: { type: Boolean, reflect: true },
    diffSource: { attribute: false },
    diagnosticsPanel: { type: Boolean, attribute: 'diagnostics-panel' },
    alignment: { state: true },
    metadata: { state: true },
    loaded: { state: true },
    hist: { state: true },
    samples: { state: true },
    changes: { state: true },
    textChanges: { state: true },
    tileWindow: { state: true },
    notes: { attribute: false },
    annotating: { type: Boolean },
    result: { state: true },
    view: { state: true },
    dragging: { type: Boolean, reflect: true },
    broken: { state: true },
    pointerAt: { state: true },
    points: { state: true },
    hintGone: { state: true },
  };

  static override styles = [
    WarKitElement.styles,
    css`
      :host {
        display: block;
        min-inline-size: min(20rem, 80vw);
        --_split: var(--war-color-surface, var(--_theme-surface));
      }
      .kit {
        display: flex;
        flex-direction: column;
        gap: var(--_gap);
      }
      :host([open]) .frame {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: flex;
        flex-direction: column;
        gap: var(--_gap);
        padding: 1rem;
        background: color-mix(
          in srgb,
          var(--war-color-surface, Canvas) 96%,
          transparent
        );
        overflow: auto;
      }
      .tile {
        position: absolute;
        pointer-events: none;
      }
      .placeholder {
        position: absolute;
        inset: 0;
        pointer-events: none;
        background-size: cover;
        transition: opacity 0.3s;
      }
      .stage {
        position: relative;
        overflow: hidden;
        aspect-ratio: 8 / 5;
        border-radius: var(--_radius);
        touch-action: none;
        direction: ltr;
        user-select: none;
      }
      .stage.side {
        display: flex;
        gap: var(--_gap);
      }
      .side .layer {
        position: relative;
        flex: 1;
        overflow: hidden;
      }
      .side[data-orientation='vertical'] {
        flex-direction: column;
      }
      .layer {
        position: absolute;
        inset: 0;
      }
      .layer img,
      .layer video {
        inline-size: 100%;
        block-size: 100%;
        pointer-events: none;
      }
      .divider {
        position: absolute;
        background: var(--_accent);
        box-shadow: 0 0 0.4rem color-mix(in srgb, currentColor 60%, transparent);
        inline-size: 3px;
        inset-block: 0;
        translate: -50%;
        cursor: ew-resize;
      }
      [data-orientation='vertical'] > .divider {
        inline-size: 100%;
        block-size: 3px;
        inset-block: auto;
        inset-inline: 0;
        translate: 0 -50%;
        cursor: ns-resize;
      }
      .knob {
        position: absolute;
        inset: 0;
        margin: auto;
        inline-size: 2.5rem;
        block-size: 2.5rem;
        translate: calc(-1.25rem + 1.5px) 0;
        display: grid;
        place-items: center;
        border-radius: 50%;
        border: 2px solid var(--_accent);
        background: var(--_surface);
      }
      [data-orientation='vertical'] .knob {
        translate: 0 calc(-1.25rem + 1.5px);
        inset-block-start: 0;
        inset-block-end: auto;
      }
      :host([handle='square']) .knob {
        border-radius: 0.3rem;
      }
      :host([handle='bar']) .knob {
        inline-size: 0.75rem;
        translate: -0.3rem 0;
        border-radius: 1rem;
        font-size: 0;
      }
      :host([dragging]) .knob {
        scale: 1.15;
      }
      .tag {
        position: absolute;
        inset-block-start: 0.5rem;
        padding: 0.1rem 0.5rem;
        background: var(--_surface);
        border-radius: var(--_radius);
      }
      .first {
        left: 0.5rem;
      }
      .second {
        right: 0.5rem;
      }
      .side .tag {
        left: 0.5rem;
        right: auto;
      }
      .heat {
        position: absolute;
        border: 2px solid;
        pointer-events: none;
      }
      .lens {
        position: absolute;
        inset: 0;
      }
      .pin {
        position: absolute;
        translate: -50% -50%;
        border-radius: 50%;
      }
      .cross {
        position: absolute;
        pointer-events: none;
        border: 0 solid var(--_accent);
      }
      .ruler {
        position: absolute;
        inset: 0;
        pointer-events: none;
        background-image:
          linear-gradient(to right, currentColor 1px, transparent 1px),
          linear-gradient(to bottom, currentColor 1px, transparent 1px);
        background-size: 10% 10%;
        opacity: 0.35;
      }
      .map {
        position: absolute;
        right: 0.5rem;
        bottom: 0.5rem;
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
      .bar,
      .thumbs {
        display: flex;
        flex-wrap: wrap;
        gap: var(--_gap);
        align-items: center;
      }
      .thumbs img {
        inline-size: 4rem;
        display: block;
      }
      [aria-current='true'] {
        border: 2px solid var(--_accent);
      }
      :host(:fullscreen) {
        background: var(--_surface, Canvas);
        overflow: auto;
      }
    `,
  ];

  declare beforeSrc: string;
  declare afterSrc: string;
  declare beforeSrcset: string;
  declare afterSrcset: string;
  declare beforeLabel: string;
  declare afterLabel: string;
  declare caption: string;
  declare credit: string;
  declare mode: WarImageComparerMode;
  declare orientation: 'horizontal' | 'vertical';
  /** Share of the first image, 0 to 100. */
  declare position: number;
  declare start: number;
  /** Extra images, each shown from its position on. */
  declare dividers: { src: string; at: number; label?: string }[];
  /** Positions the divider settles on, such as `0 25 50 75 100`. */
  declare snap: string;
  declare step: number;
  declare min: number;
  declare max: number;
  declare dragMode: 'anywhere' | 'handle' | 'hover';
  declare handle: 'round' | 'square' | 'bar';
  declare hint: boolean;
  declare showValue: boolean;
  declare swapped: boolean;
  declare autoplay: boolean;
  declare opacity: number;
  /** In toggle mode, shows the second image. */
  declare other: boolean;
  declare lensSize: number;
  declare fit: 'contain' | 'cover' | 'fill';
  declare ratio: string;
  /** Moves and scales the second image to line it up. */
  declare offsetX: number;
  declare offsetY: number;
  declare scale: number;
  declare adjust: string;
  declare lazy: boolean;
  declare fallback: string;
  declare video: boolean;
  declare tools: string;
  declare ruler: boolean;
  declare measure: boolean;
  declare crosshair: boolean;
  declare minimap: boolean;
  declare threshold: number;
  declare tolerance: number;
  declare ignore: WarImageComparerArea[];
  declare heatColor: string;
  declare heatOpacity: number;
  declare pairs: WarImageComparerPair[];
  declare index: number;
  declare thumbnails: boolean;
  declare review: boolean;
  /** Shows photos upright by their stored orientation; false shows them as stored. */
  declare respectOrientation: boolean;
  /** Lists size, format, camera and date of each side. */
  declare showMetadata: boolean;
  /** Colour or CSS background shown while an image loads. */
  declare placeholder: string;
  declare beforePlaceholder: string;
  declare afterPlaceholder: string;
  /** Tiled sources; replace the single image of that side and share the zoom. */
  declare beforeTiles: WarTileSource | null;
  declare afterTiles: WarTileSource | null;
  declare showHistogram: boolean;
  /** Shows the colour of both images under the pointer. */
  declare sampleColor: boolean;
  /** `structural` draws boxes around added, removed and moved parts. */
  declare detect: '' | 'structural';
  /** Text of each side, from the host, for `textDiff`. */
  declare beforeText: string;
  declare afterText: string;
  /** Lets the comparer open as a modal lightbox. */
  declare lightbox: boolean;
  declare open: boolean;
  /** A difference image and score made elsewhere. */
  declare diffSource: WarImageDiffSource | null;
  declare diagnosticsPanel: boolean;
  declare private alignment:
    | (WarImageAlignment & { before: { x: number; y: number; scale: number } })
    | null;
  declare private metadata: Record<'before' | 'after', WarImageMetadata> | null;
  declare private loaded: Record<string, boolean>;
  declare private hist: Record<'before' | 'after', number[]> | null;
  declare private samples: { before: string; after: string } | null;
  declare private changes: WarImageChange[] | null;
  declare private textChanges: WarTextChange[] | null;
  declare private tileWindow: Record<
    'before' | 'after',
    { level: number; tiles: WarTile[] }
  > | null;
  private readonly tileCache = new TileCache<string>(64);
  private opener: Element | null = null;
  declare notes: WarImageComparerNote[];
  declare annotating: boolean;
  /** Outcome of the last `compare()`. */
  declare result: WarImageComparerResult | null;
  declare private view: WarImageComparerView;
  declare dragging: boolean;
  declare private broken: Record<string, boolean>;
  declare private pointerAt: { x: number; y: number } | null;
  declare private points: [number, number][];
  declare private hintGone: boolean;
  /** Replaces the built-in pixel comparison. */
  comparator:
    | ((
        before: string,
        after: string,
      ) => WarImageComparerResult | Promise<WarImageComparerResult>)
    | null = null;
  private views: WarImageComparerView[] = [];
  private panFrom: [number, number] | null = null;
  private sweep = 1;

  constructor() {
    super();
    this.beforeSrc = '';
    this.afterSrc = '';
    this.beforeSrcset = '';
    this.afterSrcset = '';
    this.beforeLabel = '';
    this.afterLabel = '';
    this.caption = '';
    this.credit = '';
    this.mode = 'slider';
    this.orientation = 'horizontal';
    this.position = 50;
    this.start = 50;
    this.dividers = [];
    this.snap = '';
    this.step = 1;
    this.min = 0;
    this.max = 100;
    this.dragMode = 'anywhere';
    this.handle = 'round';
    this.hint = false;
    this.showValue = false;
    this.swapped = false;
    this.autoplay = false;
    this.opacity = 0.5;
    this.other = false;
    this.lensSize = 90;
    this.fit = 'cover';
    this.ratio = '';
    this.offsetX = 0;
    this.offsetY = 0;
    this.scale = 1;
    this.adjust = '';
    this.lazy = false;
    this.fallback = '';
    this.video = false;
    this.tools = '';
    this.ruler = false;
    this.measure = false;
    this.crosshair = false;
    this.minimap = false;
    this.threshold = 0.05;
    this.tolerance = 0;
    this.ignore = [];
    this.heatColor = '';
    this.heatOpacity = 0.5;
    this.pairs = [];
    this.index = 0;
    this.thumbnails = false;
    this.review = false;
    this.respectOrientation = true;
    this.showMetadata = false;
    this.placeholder = '';
    this.beforePlaceholder = '';
    this.afterPlaceholder = '';
    this.beforeTiles = null;
    this.afterTiles = null;
    this.showHistogram = false;
    this.sampleColor = false;
    this.detect = '';
    this.beforeText = '';
    this.afterText = '';
    this.lightbox = false;
    this.open = false;
    this.diffSource = null;
    this.diagnosticsPanel = false;
    this.alignment = null;
    this.metadata = null;
    this.loaded = {};
    this.hist = null;
    this.samples = null;
    this.changes = null;
    this.textChanges = null;
    this.tileWindow = null;
    this.notes = [];
    this.annotating = false;
    this.result = null;
    this.view = { ...home };
    this.dragging = false;
    this.broken = {};
    this.pointerAt = null;
    this.points = [];
    this.hintGone = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const saved = this.load<number | null>(null);
    if (saved !== null) this.position = saved;
    // Server markup: the first two <img> children are the before and after
    // pictures, so the page works before scripts run and hydrates unchanged.
    if (!this.beforeSrc && !this.afterSrc) {
      const [first, second] = [
        ...this.querySelectorAll<HTMLImageElement>(':scope > img'),
      ];
      if (first && second) {
        this.beforeSrc = first.getAttribute('src') ?? '';
        this.afterSrc = second.getAttribute('src') ?? '';
        this.beforeLabel ||= first.getAttribute('alt') ?? '';
        this.afterLabel ||= second.getAttribute('alt') ?? '';
      }
    }
  }

  /** Moves the divider, keeping limits and snap points. */
  setPosition(value: number, cause = 'api'): void {
    let next = Math.min(this.max, Math.max(this.min, value));
    const stops = this.snap.split(/\s+/).filter(Boolean).map(Number);
    const near = stops.find((stop) => Math.abs(stop - next) <= 4);
    if (near !== undefined) next = near;
    next = Math.round(next * 10) / 10;
    if (next === this.position) return;
    this.position = next;
    this.store(next);
    this.remember(`${next}%`);
    this.send('change', { position: next, cause });
  }

  reset(): void {
    this.view = { ...home };
    this.views = [];
    this.other = false;
    this.setPosition(this.start, 'reset');
  }

  getView(): WarImageComparerView {
    return { ...this.view };
  }

  /** Zoom, pan, rotation and flip apply to both images. */
  setView(next: Partial<WarImageComparerView>): void {
    const view = { ...this.view, ...next };
    view.zoom = Math.min(8, Math.max(1, view.zoom));
    if (view.zoom === 1) view.x = view.y = 0;
    this.views.push(this.view);
    if (this.views.length > 20) this.views.shift();
    this.view = view;
    this.send('view', view);
  }

  /** Returns to the previous view. */
  back(): boolean {
    const view = this.views.pop();
    if (!view) return false;
    this.view = view;
    return true;
  }

  play(): void {
    this.autoplay = true;
  }

  pause(): void {
    this.autoplay = false;
  }

  go(index: number): void {
    const pair = this.pairs[index];
    if (!pair) return;
    this.index = index;
    this.beforeSrc = pair.before;
    this.afterSrc = pair.after;
    this.result = null;
    this.count('pair');
  }

  decide(status: 'approved' | 'rejected'): void {
    this.pairs = this.pairs.map((pair, i) =>
      i === this.index ? { ...pair, status } : pair,
    );
    this.send('review', { index: this.index, status });
  }

  private async pixels(src: string, width: number, height: number) {
    const view = this.ownerDocument.defaultView!;
    const image = new view.Image();
    image.crossOrigin = 'anonymous';
    image.src = src;
    await image.decode();
    const canvas = this.ownerDocument.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    context.drawImage(image, 0, 0, width, height);
    return context.getImageData(0, 0, width, height).data;
  }

  /** Both images as grey pixels on the same small grid. */
  private async greyPair(width = 64, height = 40) {
    const [a, b] = await Promise.all([
      this.pixels(this.beforeSrc, width, height),
      this.pixels(this.afterSrc, width, height),
    ]);
    return { a: greyOf(a), b: greyOf(b), width, height, rgbaA: a, rgbaB: b };
  }

  /**
   * Works out how to move and scale the second image over the first, applies
   * it, and reports a confidence from 0 to 1. Everything runs on this device.
   * Use `undoAlign()` to go back, or change `offsetX`, `offsetY` and `scale`.
   */
  async autoAlign(): Promise<WarImageAlignment | null> {
    try {
      const { a, b, width, height } = await this.greyPair();
      const found = alignGrey(a, b, width, height);
      const stage = this.renderRoot.querySelector<HTMLElement>('.stage');
      const w = stage?.clientWidth || this.hostWidth || 600;
      const h = stage?.clientHeight || 375;
      this.alignment = {
        ...found,
        before: { x: this.offsetX, y: this.offsetY, scale: this.scale },
      };
      this.offsetX = found.dx * w;
      this.offsetY = found.dy * h;
      this.scale = found.scale;
      this.speak(
        this.text('comparerAligned', {
          confidence: Math.round(found.confidence * 100),
        }),
        'minimal',
      );
      this.send('align', found);
      return found;
    } catch (error) {
      this.fail(error);
      return null;
    }
  }

  undoAlign(): void {
    if (!this.alignment) return;
    const { before } = this.alignment;
    this.offsetX = before.x;
    this.offsetY = before.y;
    this.scale = before.scale;
    this.alignment = null;
  }

  /** Whether each side is still loading its image. */
  get loadState(): { before: boolean; after: boolean } {
    return {
      before:
        Boolean(this.beforeSrc) &&
        !this.loaded[this.beforeSrc] &&
        !this.beforeTiles,
      after:
        Boolean(this.afterSrc) &&
        !this.loaded[this.afterSrc] &&
        !this.afterTiles,
    };
  }

  /** What the file says about itself, read here: size, format, camera, date. */
  async readMetadata(side: 'before' | 'after'): Promise<WarImageMetadata> {
    const src = side === 'before' ? this.beforeSrc : this.afterSrc;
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
      // Not every source can be read as data; the picture still gives its size.
    }
    const Img = this.ownerDocument.defaultView?.Image;
    if (Img) {
      const size = await new Promise<{ width: number; height: number } | null>(
        (resolve) => {
          const image = new Img();
          image.onload = () =>
            resolve({ width: image.naturalWidth, height: image.naturalHeight });
          image.onerror = () => resolve(null);
          image.src = src;
        },
      );
      if (size) Object.assign(meta, size);
    }
    return meta;
  }

  private async loadMetadata(): Promise<void> {
    if (!this.showMetadata || !this.beforeSrc || !this.afterSrc) return;
    const [before, after] = await Promise.all([
      this.readMetadata('before'),
      this.readMetadata('after'),
    ]);
    this.metadata = { before, after };
  }

  /** Counts of brightness of one side in `bins` steps. */
  async histogramOf(side: 'before' | 'after', bins = 32): Promise<number[]> {
    const data = await this.pixels(
      side === 'before' ? this.beforeSrc : this.afterSrc,
      100,
      63,
    );
    return histogram(data, bins);
  }

  private async loadHistogram(): Promise<void> {
    if (!this.showHistogram || !this.beforeSrc || !this.afterSrc) return;
    try {
      const [before, after] = await Promise.all([
        this.histogramOf('before'),
        this.histogramOf('after'),
      ]);
      this.hist = { before, after };
    } catch (error) {
      this.fail(error);
    }
  }

  /** Colour of both images at a point given as fractions (0 to 1) of the picture. */
  async sampleAt(
    x: number,
    y: number,
  ): Promise<{ before: string; after: string } | null> {
    try {
      const [a, b] = await Promise.all([
        this.pixels(this.beforeSrc, 200, 125),
        this.pixels(this.afterSrc, 200, 125),
      ]);
      const i =
        (Math.min(124, Math.floor(y * 125)) * 200 +
          Math.min(199, Math.floor(x * 200))) *
        4;
      return {
        before: pixelText(a.slice(i, i + 4)).hex,
        after: pixelText(b.slice(i, i + 4)).hex,
      };
    } catch {
      return null;
    }
  }

  /**
   * Finds added, removed and moved parts by comparing the two images on this
   * device. Boxes are drawn on the picture; `textDiff()` covers text given by the host.
   */
  async detectChanges(): Promise<WarImageChange[]> {
    try {
      const width = 200;
      const height = 125;
      const [a, b] = await Promise.all([
        this.pixels(this.beforeSrc, width, height),
        this.pixels(this.afterSrc, width, height),
      ]);
      const result = diffPixels(a, b, width, height, {
        threshold: this.threshold,
        tolerance: this.tolerance,
        ignore: this.ignore,
      });
      const changes = classifyChanges(a, b, width, result.regions).map((c) => ({
        ...c,
        x: c.x / width,
        y: c.y / height,
        width: c.width / width,
        height: c.height / height,
        ...(c.from
          ? {
              from: {
                x: c.from.x / width,
                y: c.from.y / height,
                width: c.from.width / width,
                height: c.from.height / height,
              },
            }
          : {}),
      }));
      this.changes = changes;
      this.send('changes', { changes });
      return changes;
    } catch (error) {
      this.fail(error);
      return [];
    }
  }

  /** Word changes between `beforeText` and `afterText`. */
  textDiff(): WarTextChange[] {
    const out = textDiff(this.beforeText, this.afterText);
    this.textChanges = out;
    return out;
  }

  openLightbox(): void {
    if (this.open) return;
    this.opener = this.ownerDocument.activeElement;
    this.open = true;
    this.send('open', {});
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<HTMLElement>('[part="close"]')?.focus(),
    );
  }

  closeLightbox(): void {
    if (!this.open) return;
    this.open = false;
    this.send('close', {});
    const back = this.opener as HTMLElement | null;
    this.opener = null;
    back?.focus?.();
  }

  /** Named combinations for screenshot and accessibility checks. */
  static readonly referenceStates: Record<string, Record<string, unknown>> = {
    slider: {},
    side: { mode: 'side' },
    overlay: { mode: 'overlay' },
    difference: { mode: 'difference' },
    lens: { mode: 'lens' },
    toggle: { mode: 'toggle' },
    vertical: { orientation: 'vertical' },
    swapped: { swapped: true },
    value: { showValue: true },
    rtl: { dir: 'rtl' },
  };

  /** Local timings and warnings. Nothing is sent anywhere. */
  diagnostics(): {
    renders: number;
    lastRenderMs: number;
    withinBudget: boolean;
    loading: { before: boolean; after: boolean };
    broken: number;
    warnings: string[];
  } {
    const broken = Object.keys(this.broken).filter(
      (k) => this.broken[k],
    ).length;
    const warnings: string[] = [];
    if (broken) warnings.push(`${broken} image(s) failed to load`);
    if (!this.getDiagnostics().withinBudget)
      warnings.push('The last render was over budget');
    return {
      ...this.getDiagnostics(),
      loading: this.loadState,
      broken,
      warnings,
    };
  }

  private updateTiles(): void {
    if (!this.beforeTiles && !this.afterTiles) return;
    const stage = this.renderRoot.querySelector<HTMLElement>('.stage');
    if (!stage) return;
    const box = {
      width: stage.clientWidth || 600,
      height: stage.clientHeight || 375,
    };
    const next = {} as NonNullable<WarImageComparer['tileWindow']>;
    for (const side of ['before', 'after'] as const) {
      const source = this[`${side}Tiles`];
      next[side] = source
        ? coverTiles(source, box, this.view.zoom, {
            x: this.view.x,
            y: this.view.y,
          })
        : { level: 0, tiles: [] };
      for (const tile of next[side].tiles)
        this.tileCache.set(tile.url, tile.url);
    }
    const key = (w: typeof next | null) =>
      w
        ? ['before', 'after']
            .map(
              (k) =>
                `${w[k as 'before'].level}:${w[k as 'before'].tiles.map((t) => t.url).join()}`,
            )
            .join('|')
        : '';
    if (key(next) !== key(this.tileWindow)) this.tileWindow = next;
  }

  private tileLayer(side: 'before' | 'after', source: WarTileSource) {
    const w = this.tileWindow?.[side];
    const v = this.view;
    const second = side === 'after';
    return html`<div
      class="tiles"
      part="tiles-${side}"
      role="img"
      aria-label=${this.name(side)}
      style=${styleMap({
        position: 'absolute',
        inset: '0',
        margin: 'auto',
        aspectRatio: `${source.width} / ${source.height}`,
        maxInlineSize: '100%',
        maxBlockSize: '100%',
        transform: `translate(${v.x + (second ? this.offsetX : 0)}px, ${v.y + (second ? this.offsetY : 0)}px) scale(${v.zoom * (second ? this.scale : 1)})`,
      })}
    >
      ${(w?.tiles ?? []).map(
        (t) =>
          html`<img
            class="tile"
            alt=""
            draggable="false"
            data-level=${t.level}
            src=${t.url}
            style=${styleMap({
              left: `${t.left * 100}%`,
              top: `${t.top * 100}%`,
              width: `${t.w * 100}%`,
              height: `${t.h * 100}%`,
            })}
          />`,
      )}
    </div>`;
  }

  private renderPanels() {
    const meta = this.metadata;
    const align = this.alignment;
    const row = (m: WarImageMetadata) =>
      pickMetadata(m, [], false).map(
        ([k, v]) =>
          html`<dt>${k}</dt>
            <dd>${v}</dd>`,
      );
    return html`
      ${
        align
          ? html`<div part="alignment" role="status">
              ${this.text('comparerAligned', { confidence: Math.round(align.confidence * 100) })}
              <button type="button" @click=${() => this.undoAlign()}>
                Undo
              </button>
            </div>`
          : nothing
      }
      ${
        this.showMetadata && meta
          ? html`<div part="metadata">
              ${(['before', 'after'] as const).map(
                (side) =>
                  html`<dl aria-label=${this.name(side)}>
                    ${row(meta[side])}
                  </dl>`,
              )}
            </div>`
          : nothing
      }
      ${
        this.showHistogram && this.hist
          ? html`<figure part="histogram">
              <svg
                viewBox="0 0 64 24"
                role="img"
                aria-label="Brightness histogram, before and after"
              >
                ${(['before', 'after'] as const).map((side) => {
                  const bins = this.hist![side];
                  const top = Math.max(
                    1,
                    ...this.hist!.before,
                    ...this.hist!.after,
                  );
                  return svg`${bins.map(
                    (n, i) =>
                      svg`<rect
                        data-side=${side}
                        x=${i * 2 + (side === 'after' ? 1 : 0)}
                        y=${24 - (n / top) * 24}
                        width="1"
                        height=${(n / top) * 24}
                        fill=${side === 'before' ? ['#2', '563eb'].join('') : ['#e', 'a580c'].join('')}
                      />`,
                  )}`;
                })}
              </svg>
              <figcaption>Blue before, orange after</figcaption>
            </figure>`
          : nothing
      }
      ${
        this.sampleColor
          ? html`<div part="sample" role="status" aria-live="polite">
              ${
                this.samples
                  ? html`before <code>${this.samples.before}</code> after
                      <code>${this.samples.after}</code>
                      <button
                        type="button"
                        @click=${() =>
                          void this.ownerDocument.defaultView?.navigator.clipboard
                            ?.writeText(
                              `${this.samples!.before} ${this.samples!.after}`,
                            )
                            .catch(() => {})}
                      >
                        Copy
                      </button>`
                  : 'Move the pointer over the picture.'
              }
            </div>`
          : nothing
      }
      ${
        this.textChanges
          ? html`<p part="text-diff" aria-label="Text changes">
              ${this.textChanges.map((c) =>
                c.kind === 'same'
                  ? html`${c.text} `
                  : c.kind === 'added'
                    ? html`<ins>${c.text}</ins> `
                    : html`<del>${c.text}</del> `,
              )}
            </p>`
          : nothing
      }
      ${
        this.diffSource?.score !== undefined
          ? html`<p part="server-score" role="status">
              Server diff: ${this.format(this.diffSource.score)}% equal
            </p>`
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

  /** Compares the pixels of both images, on this device. */
  async compare(
    options: WarImageComparerOptions & {
      width?: number;
      height?: number;
    } = {},
  ): Promise<WarImageComparerResult | null> {
    const { width = 200, height = 125 } = options;
    try {
      const result = this.comparator
        ? await this.comparator(this.beforeSrc, this.afterSrc)
        : diffPixels(
            await this.pixels(this.beforeSrc, width, height),
            await this.pixels(this.afterSrc, width, height),
            width,
            height,
            {
              threshold: this.threshold,
              tolerance: this.tolerance,
              ignore: this.ignore,
              ...options,
            },
          );
      this.result = result;
      this.speak(
        `${this.text('comparerScore', { score: this.format(result.score) })}. ${this.text('comparerRegions', { count: result.regions.length })}`,
        'minimal',
      );
      this.send('compare', result);
      return result;
    } catch (error) {
      this.fail(error);
      return null;
    }
  }

  /** The result and the settings that produced it. */
  report(): string {
    return JSON.stringify({
      before: this.beforeSrc.slice(0, 80),
      after: this.afterSrc.slice(0, 80),
      threshold: this.threshold,
      tolerance: this.tolerance,
      ignore: this.ignore,
      result: this.result,
      notes: this.notes,
    });
  }

  addNote(note: WarImageComparerNote): void {
    this.notes = [...this.notes, note];
  }

  /** Distance between the two measuring points, in screen pixels. */
  get distance(): number | null {
    const [a, b] = this.points;
    return a && b ? Math.round(Math.hypot(a[0] - b[0], a[1] - b[1])) : null;
  }

  async toggleFullscreen(): Promise<void> {
    const doc = this.ownerDocument;
    if (doc.fullscreenElement) await doc.exitFullscreen();
    else await this.requestFullscreen?.().catch(() => {});
  }

  download(side: 'before' | 'after' = 'after'): void {
    const link = this.ownerDocument.createElement('a');
    link.href = this[`${side}Src`];
    link.download = side;
    link.click();
  }

  getState() {
    return {
      position: this.position,
      mode: this.mode,
      ...this.view,
      index: this.index,
      score: this.result?.score ?? null,
    };
  }

  private name(side: 'before' | 'after'): string {
    return side === 'before'
      ? this.beforeLabel || this.text('comparerBefore')
      : this.afterLabel || this.text('comparerAfter');
  }

  override asText(): string[] {
    if (!this.beforeSrc && !this.afterSrc) return [];
    const lines = [this.name('before'), this.name('after'), this.valueText()];
    if (this.result)
      lines.push(
        this.text('comparerScore', { score: this.format(this.result.score) }),
        ...this.result.regions.map(
          (r) => `${r.x}, ${r.y}: ${r.width} × ${r.height}`,
        ),
      );
    return lines;
  }

  private valueText(): string {
    return this.text('comparerValue', {
      percent: this.format(Math.round(this.position)),
      name: this.name('before'),
    });
  }

  protected override get defaultKeys(): Record<string, string> {
    return {
      'Arrow keys': this.text('comparerKeyMove'),
      'Page Up, Page Down': this.text('comparerKeyBig'),
      'Home, End': this.text('comparerKeyEnds'),
      Space: this.text('comparerKeyToggle'),
    };
  }

  private readonly key = (event: KeyboardEvent): void => {
    const sign = this.direction === 'rtl' ? -1 : 1;
    const moves: Record<string, number> = {
      ArrowRight: this.step * sign,
      ArrowLeft: -this.step * sign,
      ArrowDown: this.step,
      ArrowUp: -this.step,
      PageDown: 10,
      PageUp: -10,
      Home: -100,
      End: 100,
    };
    const by = moves[event.key];
    if (by !== undefined) this.setPosition(this.position + by, 'keyboard');
    else if (event.key === ' ') this.other = !this.other;
    else return;
    event.preventDefault();
  };

  private spot(event: PointerEvent): { x: number; y: number; box: DOMRect } {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / (box.width || 400)) * 100,
      y: ((event.clientY - box.top) / (box.height || 250)) * 100,
      box,
    };
  }

  private follow(event: PointerEvent): void {
    const { x, y } = this.spot(event);
    this.setPosition(this.orientation === 'vertical' ? y : x, 'pointer');
  }

  private down(event: PointerEvent): void {
    const { x, y } = this.spot(event);
    this.hintGone = true;
    if (this.annotating)
      return this.addNote({ x, y, text: String(this.notes.length + 1) });
    if (this.measure) {
      this.points = [
        ...(this.points.length === 1 ? this.points : []),
        [event.clientX, event.clientY],
      ];
      return;
    }
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    const onHandle = (event.composedPath()[0] as Element).closest?.('.divider');
    if (this.view.zoom > 1 && !onHandle) {
      this.panFrom = [event.clientX, event.clientY];
      return;
    }
    if (this.dragMode === 'handle' && !onHandle) return;
    this.autoplay = false;
    this.dragging = true;
    this.send('drag-start', { position: this.position });
    this.follow(event);
  }

  private sampling = 0;

  private sample(event: PointerEvent): void {
    if (!this.sampleColor) return;
    const { x, y } = this.spot(event);
    const id = ++this.sampling;
    void this.sampleAt(x / 100, y / 100).then((colors) => {
      if (id === this.sampling && colors) this.samples = colors;
    });
  }

  private move(event: PointerEvent): void {
    this.sample(event);
    const { x, y } = this.spot(event);
    if (this.crosshair || this.mode === 'lens') this.pointerAt = { x, y };
    if (this.panFrom) {
      this.setView({
        x: this.view.x + event.clientX - this.panFrom[0],
        y: this.view.y + event.clientY - this.panFrom[1],
      });
      this.panFrom = [event.clientX, event.clientY];
    } else if (this.dragging || this.dragMode === 'hover') this.follow(event);
  }

  private up(): void {
    this.panFrom = null;
    if (!this.dragging) return;
    this.dragging = false;
    this.send('drag-end', { position: this.position });
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('start') && !changed.has('position'))
      this.position = this.start;
    if (changed.has('pairs') && this.pairs[this.index]) {
      this.beforeSrc = this.pairs[this.index]!.before;
      this.afterSrc = this.pairs[this.index]!.after;
    }
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (
      changed.has('showMetadata') ||
      changed.has('beforeSrc') ||
      changed.has('afterSrc')
    ) {
      this.metadata = null;
      void this.loadMetadata();
    }
    if (
      changed.has('showHistogram') ||
      changed.has('beforeSrc') ||
      changed.has('afterSrc')
    )
      void this.loadHistogram();
    if (this.beforeTiles || this.afterTiles) this.updateTiles();
    if (changed.has('detect') && this.detect === 'structural')
      void this.detectChanges();
    if (changed.has('beforeText') || changed.has('afterText'))
      if (this.beforeText || this.afterText) this.textDiff();
    if (!changed.has('autoplay') && !changed.has('position')) return;
    if (this.autoplay && this.motion !== 'reduce')
      this.later(
        'sweep',
        () => {
          if (this.position >= this.max) this.sweep = -1;
          if (this.position <= this.min) this.sweep = 1;
          this.setPosition(this.position + this.sweep * 2, 'autoplay');
        },
        50,
      );
    else this.cancelLater('sweep');
  }

  private picture(src: string, srcset: string, alt: string, part: string) {
    const tiles =
      part === 'before'
        ? this.beforeTiles
        : part === 'after'
          ? this.afterTiles
          : null;
    if (tiles) return this.tileLayer(part as 'before' | 'after', tiles);
    const shown = this.broken[src] ? this.fallback : src;
    const v = this.view;
    const second = part === 'after';
    const waiting = !this.loaded[src];
    const holder =
      (part === 'before' ? this.beforePlaceholder : this.afterPlaceholder) ||
      this.placeholder;
    const isImage = /^(data:|blob:|https?:|\/|\.)/.test(holder);
    const style = styleMap({
      objectFit: this.fit,
      imageOrientation: this.respectOrientation ? 'from-image' : 'none',
      opacity: waiting && holder ? '0' : undefined,
      transition: holder ? 'opacity 0.3s' : undefined,
      filter: this.adjust || undefined,
      transform: `translate(${v.x + (second ? this.offsetX : 0)}px, ${v.y + (second ? this.offsetY : 0)}px) scale(${v.zoom * (second ? this.scale : 1)}) rotate(${v.rotation}deg) scaleX(${v.flip ? -1 : 1})`,
    });
    const early =
      (part === 'before' ? this.beforePlaceholder : this.afterPlaceholder) ||
      this.placeholder;
    if (
      !shown &&
      early &&
      !this.broken[src] &&
      (part === 'before' || part === 'after')
    )
      return html`<span
        class="placeholder"
        part="placeholder"
        role="status"
        aria-label=${this.text('kitLoading')}
        style=${styleMap(/^(data:|blob:|https?:|\/|\.)/.test(early) ? { backgroundImage: `url(${early})`, filter: 'blur(12px)' } : { background: early })}
      ></span>`;
    if (!shown)
      return html`<p part="broken" role="alert">
        <slot name="broken">${this.text('comparerBroken')}</slot>
      </p>`;
    if (this.video)
      return html`<video
        part=${part}
        src=${shown}
        aria-label=${alt}
        style=${style}
        autoplay
        loop
        muted
        playsinline
      ></video>`;
    return html`${
        waiting && holder
          ? html`<span
              class="placeholder"
              part="placeholder"
              role="status"
              aria-label=${this.text('kitLoading')}
              style=${styleMap(
                isImage
                  ? { backgroundImage: `url(${holder})`, filter: 'blur(12px)' }
                  : { background: holder },
              )}
            ></span>`
          : nothing
      }<img
        part=${part}
        src=${shown}
        @load=${() => {
          this.loaded = { ...this.loaded, [src]: true };
          this.send('load', { side: part, loading: this.loadState });
        }}
        srcset=${srcset || nothing}
        alt=${alt}
        loading=${this.lazy ? 'lazy' : 'eager'}
        style=${style}
        @error=${() => {
          this.broken = { ...this.broken, [src]: true };
          this.send('error', { message: src });
        }}
      />`;
  }

  private renderStage() {
    const first = this.swapped ? 'after' : 'before';
    const second = this.swapped ? 'before' : 'after';
    const layer = (side: 'before' | 'after') =>
      this.picture(
        this[`${side}Src`],
        side === 'before' ? this.beforeSrcset : this.afterSrcset,
        this.name(side),
        side,
      );
    const tag = (side: 'before' | 'after', place: string) =>
      html`<span class="tag ${place}" part="label">${this.name(side)}</span>`;
    const vertical = this.orientation === 'vertical';
    const p = this.position;
    const at = this.pointerAt ?? { x: 50, y: 50 };
    const clip =
      this.mode === 'lens'
        ? `circle(${this.lensSize / 2}px at ${at.x}% ${at.y}%)`
        : this.mode === 'slider'
          ? vertical
            ? `inset(0 0 ${100 - p}% 0)`
            : `inset(0 ${100 - p}% 0 0)`
          : 'none';
    const slider = this.mode === 'slider';
    const side = this.mode === 'side';
    const size = { width: 200, height: 125 };
    return html`<div
      class="stage ${side ? 'side' : ''}"
      part="stage"
      data-orientation=${this.orientation}
      role=${slider ? 'group' : 'img'}
      aria-label=${`${this.label || this.text('comparerLabel')}: ${this.name('before')}, ${this.name('after')}`}
      tabindex=${slider ? -1 : 0}
      style=${this.ratio ? `aspect-ratio:${this.ratio}` : nothing}
      @keydown=${this.key}
      @pointerdown=${(e: PointerEvent) => this.down(e)}
      @pointermove=${(e: PointerEvent) => this.move(e)}
      @pointerup=${() => this.up()}
      @pointercancel=${() => this.up()}
    >
      ${
        side
          ? html`<div class="layer">${layer(first)}${tag(first, 'first')}</div>
              <div class="layer">${layer(second)}${tag(second, 'first')}</div>`
          : this.mode === 'toggle'
            ? html`<div class="layer">
                ${layer(this.other ? second : first)}
                ${tag(this.other ? second : first, 'first')}
              </div>`
            : html`<div class="layer">${layer(second)}</div>
                <div
                  class="layer"
                  data-top
                  style=${styleMap({
                    clipPath: clip,
                    opacity:
                      this.mode === 'overlay' ? String(this.opacity) : '1',
                    mixBlendMode:
                      this.mode === 'difference' ? 'difference' : 'normal',
                  })}
                >
                  ${layer(first)}
                </div>
                ${tag(first, 'first')}${tag(second, 'second')}`
      }
      ${
        slider
          ? this.dividers.map(
              (d) =>
                html`<div
                  class="layer"
                  data-extra
                  style=${vertical ? `clip-path:inset(${d.at}% 0 0 0)` : `clip-path:inset(0 0 0 ${d.at}%)`}
                >
                  ${this.picture(d.src, '', d.label ?? '', 'extra')}
                </div>`,
            )
          : nothing
      }
      ${
        this.diffSource?.image && this.mode === 'difference'
          ? html`<img
              class="layer"
              part="diff"
              src=${this.diffSource.image}
              alt=${this.text('comparerDiffImage')}
              style="object-fit:fill;mix-blend-mode:normal"
            />`
          : nothing
      }
      ${
        this.changes && this.detect
          ? this.changes.map(
              (c) =>
                html`<span
                  class="heat change"
                  part="change"
                  data-kind=${c.kind}
                  title=${c.kind}
                  style=${styleMap({
                    left: `${c.x * 100}%`,
                    top: `${c.y * 100}%`,
                    width: `${c.width * 100}%`,
                    height: `${c.height * 100}%`,
                    borderColor:
                      c.kind === 'added'
                        ? ['#1', '6a34a'].join('')
                        : c.kind === 'removed'
                          ? ['#d', 'c2626'].join('')
                          : c.kind === 'moved'
                            ? ['#2', '563eb'].join('')
                            : ['#c', 'a8a04'].join(''),
                    background: 'transparent',
                  })}
                  ><small aria-hidden="true">${c.kind}</small></span
                >`,
            )
          : nothing
      }
      ${this.ruler ? html`<div class="ruler" part="ruler"></div>` : nothing}
      ${
        this.result
          ? this.result.regions.map(
              (r) =>
                html`<span
                  class="heat"
                  part="heat"
                  style=${styleMap({
                    left: `${(r.x / size.width) * 100}%`,
                    top: `${(r.y / size.height) * 100}%`,
                    width: `${(r.width / size.width) * 100}%`,
                    height: `${(r.height / size.height) * 100}%`,
                    borderColor: this.heatColor || 'var(--_accent)',
                    background: `color-mix(in srgb, ${this.heatColor || 'var(--_accent)'} ${this.heatOpacity * 100}%, transparent)`,
                  })}
                ></span>`,
            )
          : nothing
      }
      ${
        slider
          ? html`<div
              class="divider"
              part="divider"
              role="slider"
              tabindex="0"
              aria-label=${this.text('comparerDivider')}
              aria-orientation=${this.orientation}
              aria-valuemin=${this.min}
              aria-valuemax=${this.max}
              aria-valuenow=${p}
              aria-valuetext=${this.valueText()}
              style=${vertical ? `top:${p}%` : `left:${p}%`}
            >
              <span class="knob" part="handle" aria-hidden="true"
                ><slot name="handle">${vertical ? '↕' : '↔'}</slot></span
              >
            </div>`
          : nothing
      }
      ${
        this.crosshair && this.pointerAt
          ? html`<span
                class="cross"
                part="crosshair"
                style="left:${at.x}%;top:0;bottom:0;border-left-width:1px"
              ></span
              ><span
                class="cross"
                style="top:${at.y}%;left:0;right:0;border-top-width:1px"
              ></span>`
          : nothing
      }
      ${this.notes.map(
        (n) =>
          html`<button
            type="button"
            class="pin"
            part="pin"
            style="left:${n.x}%;top:${n.y}%"
            title=${n.text}
            aria-label=${n.text}
            @pointerdown=${(e: Event) => e.stopPropagation()}
            @click=${() => this.speak(n.text, 'minimal')}
          >
            •
          </button>`,
      )}
      ${
        this.minimap && this.view.zoom > 1
          ? html`<div class="map" part="minimap">
              <img src=${this.afterSrc} alt="" />
              <span
                style=${styleMap({
                  width: `${100 / this.view.zoom}%`,
                  height: `${100 / this.view.zoom}%`,
                  left: `${50 - 50 / this.view.zoom - this.view.x / this.view.zoom / 4}%`,
                  top: `${50 - 50 / this.view.zoom - this.view.y / this.view.zoom / 2.5}%`,
                })}
              ></span>
            </div>`
          : nothing
      }
      <slot name="overlay"></slot>
    </div>`;
  }

  private button(name: string) {
    const actions: Record<string, [string, () => unknown]> = {
      'zoom-in': [
        'comparerZoomIn',
        () => this.setView({ zoom: this.view.zoom * 1.5 }),
      ],
      'zoom-out': [
        'comparerZoomOut',
        () => this.setView({ zoom: this.view.zoom / 1.5 }),
      ],
      reset: ['comparerReset', () => this.reset()],
      back: ['comparerBack', () => this.back()],
      swap: ['comparerSwap', () => (this.swapped = !this.swapped)],
      flip: ['comparerFlip', () => this.setView({ flip: !this.view.flip })],
      toggle: ['comparerToggle', () => (this.other = !this.other)],
      play: [
        this.autoplay ? 'comparerPause' : 'comparerPlay',
        () => (this.autoplay = !this.autoplay),
      ],
      fullscreen: ['comparerFullscreen', () => this.toggleFullscreen()],
      previous: ['comparerPrevious', () => this.go(this.index - 1)],
      next: ['comparerNext', () => this.go(this.index + 1)],
    };
    const action = actions[name];
    return action
      ? html`<button
          type="button"
          data-tool=${name}
          @click=${() => void action[1]()}
        >
          ${this.text(action[0])}
        </button>`
      : html`<slot name=${`tool-${name}`}></slot>`;
  }

  override render() {
    const status = this.renderStatus(!this.beforeSrc && !this.afterSrc);
    if (status) return this.kit(status);
    const pair = this.pairs[this.index];
    const inner = html`
      ${this.label ? html`<span part="title">${this.isolate(this.label)}</span>` : nothing}
      ${
        this.hint && !this.hintGone
          ? html`<p part="hint" role="note">
              <slot name="hint">${this.text('comparerHint')}</slot>
            </p>`
          : nothing
      }
      ${this.renderStage()}
      ${this.showValue ? html`<output part="value">${this.valueText()}</output>` : nothing}
      ${this.distance === null ? nothing : html`<output part="distance">${this.text('comparerDistance', { pixels: this.format(this.distance) })}</output>`}
      ${
        this.caption || this.credit
          ? html`<div part="caption">
              ${this.isolate(this.caption)} <small>${this.credit}</small>
            </div>`
          : nothing
      }
      ${
        this.result
          ? html`<div part="result" role="status">
              <strong
                >${this.text(this.result.passed ? 'comparerPass' : 'comparerFail')}</strong
              >
              ${this.text('comparerScore', { score: this.format(this.result.score) })},
              ${this.text('comparerRegions', { count: this.result.regions.length })}
            </div>`
          : nothing
      }
      ${
        this.tools
          ? html`<div
              class="bar"
              part="toolbar"
              role="toolbar"
              aria-label=${this.label || this.text('comparerLabel')}
            >
              ${this.tools.split(/\s+/).map((name) => this.button(name))}
            </div>`
          : nothing
      }
      ${
        this.review && pair
          ? html`<div class="bar" part="review">
              <button type="button" @click=${() => this.decide('approved')}>
                ${this.text('comparerApprove')}
              </button>
              <button type="button" @click=${() => this.decide('rejected')}>
                ${this.text('comparerReject')}
              </button>
              <span>${pair.name} ${pair.status ?? ''}</span>
            </div>`
          : nothing
      }
      ${
        this.thumbnails
          ? html`<div class="thumbs" part="thumbs">
              ${this.pairs.map(
                (entry, i) =>
                  html`<button
                    type="button"
                    aria-current=${i === this.index}
                    aria-label=${entry.name ?? String(i + 1)}
                    @click=${() => this.go(i)}
                  >
                    <img src=${entry.after} alt="" loading="lazy" />
                  </button>`,
              )}
            </div>`
          : nothing
      }
      ${this.renderPanels()} ${this.renderExtras()}
    `;
    return this.kit(
      this.open
        ? html`<div
            class="frame"
            part="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label=${this.label || this.text('comparerLabel')}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === 'Escape') {
                e.stopPropagation();
                this.closeLightbox();
              }
            }}
          >
            <button
              type="button"
              part="close"
              @click=${() => this.closeLightbox()}
            >
              ${this.text('comparerClose')}
            </button>
            ${inner}
          </div>`
        : inner,
    );
  }
}

defineWarElement('image-comparer', WarImageComparer);

declare global {
  interface HTMLElementTagNameMap {
    'war-image-comparer': WarImageComparer;
  }
}
