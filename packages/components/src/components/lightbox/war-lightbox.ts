import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { Messages, type MessageValues } from '@warlockcode/warui-core';
import {
  colorScale,
  createTheme,
  exportTokens,
  type BrandInput,
  type BrandTheme,
  type PaletteName,
} from '@warlockcode/warui-themes';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { lockScroll } from '../../controllers/overlay/scroll-lock.js';
import { defaultTrueConverter } from '../../base/converters.js';
import { pseudoLocalizeText } from '../../base/pseudo-localize.js';
import {
  buildThemeFallbackStyles,
  resolveTheme,
} from '../../base/theme-scope.js';
import {
  clampPan,
  detectType,
  initialView,
  safeUrl,
  stepIndex,
  zoomAround,
  type WarLightboxAdapter,
  type WarLightboxItem,
  type WarLightboxType,
  type WarLightboxTypeRule,
  type WarLightboxView,
} from './lightbox-model.js';
import { lightboxStyles } from './lightbox-styles.js';
import { en as lightboxEnglish } from '@warlockcode/warui-core/i18n/messages/lightbox';
import { registerMessages } from '../../base/messages.js';

registerMessages('lightbox', 'en', lightboxEnglish);

export type WarLightboxCause =
  | 'api'
  | 'button'
  | 'keyboard'
  | 'swipe'
  | 'thumbnail'
  | 'autoplay'
  | 'trigger'
  | 'backdrop'
  | 'history';

export interface WarLightboxChangeDetail {
  index: number;
  item: WarLightboxItem;
  cause: WarLightboxCause;
}

export interface WarLightboxAction {
  id: string;
  label: string;
}

export type WarLightboxToolbarItem =
  | 'zoom'
  | 'rotate'
  | 'fullscreen'
  | 'play'
  | 'download'
  | 'original'
  | 'share'
  | 'copy'
  | 'print'
  | 'info'
  | 'help'
  | 'overview'
  | 'select'
  | 'compare';

export type WarLightboxTemplate = (
  item: WarLightboxItem,
  index: number,
) => TemplateResult | string;

export type WarLightboxLoader = (
  offset: number,
  filter: string,
) => Promise<{ items: readonly WarLightboxItem[]; hasMore: boolean }>;

export type WarLightboxPalette = PaletteName | '';
export type WarLightboxNumberFormat = Intl.NumberFormatOptions;
export type WarLightboxDateFormat = Intl.DateTimeFormatOptions;

export interface WarLightboxState {
  open: boolean;
  index: number;
  zoom: number;
  x: number;
  y: number;
  rotation: number;
  selection: number[];
  group: string;
}

const catalog = new Messages();
const sizeTargets = new Map<Element, () => void>();
let sizeObserver: ResizeObserver | undefined;
/** Open lightboxes, the last one is on top. */
const stack: WarLightbox[] = [];

const DEFAULT_TOOLBAR: readonly WarLightboxToolbarItem[] = [
  'zoom',
  'fullscreen',
];

/**
 * @tag war-lightbox
 *
 * A viewer for images, video, audio, documents and other media, on the native
 * `<dialog>` element.
 *
 * @fires {CustomEvent<{open: boolean, reason: string}>} war-open-change - The viewer opened or closed.
 * @fires war-before-open - Cancelable.
 * @fires war-open - The viewer opened.
 * @fires war-before-close - Cancelable.
 * @fires war-close - The viewer closed.
 * @fires war-change - The slide changed.
 * @fires war-group-change - Another set was opened.
 * @fires war-zoom-change - The zoom level changed.
 * @fires war-action - A custom button or menu entry was chosen.
 * @fires war-hotspot-click - A hotspot was opened.
 * @fires war-selection-change - The favourite slides changed.
 * @fires war-load - Media finished loading.
 * @fires war-gesture - A pointer gesture was resolved.
 * @fires war-interaction - Local usage hook; nothing is sent anywhere.
 * @fires war-announce - A screen reader message was queued.
 * @fires war-error - Media, a template or a loader failed.
 * @csspart dialog
 * @csspart toolbar
 * @csspart stage
 * @csspart media
 * @csspart caption
 * @csspart thumbnails
 * @slot slide - Content of an `html` item without its own markup.
 * @slot empty - Content of the empty state.
 * @slot tooltip - Extra hover content next to the toolbar.
 */
export class WarLightbox extends WarElement {
  static override styles = [
    WarElement.styles as never,
    buildThemeFallbackStyles(),
    lightboxStyles,
  ];

  static override properties = {
    items: { type: Array },
    index: { type: Number, reflect: true },
    opened: { type: Boolean, attribute: 'open', reflect: true },
    trigger: {},
    selector: {},
    backdrop: {},
    backdropOpacity: { type: Number, attribute: 'backdrop-opacity' },
    closeOnBackdrop: {
      attribute: 'close-on-backdrop',
      converter: defaultTrueConverter,
    },
    closeOnEscape: {
      attribute: 'close-on-escape',
      converter: defaultTrueConverter,
    },
    closeOnSwipe: { type: Boolean, attribute: 'close-on-swipe' },
    lockScroll: { attribute: 'lock-scroll', converter: defaultTrueConverter },
    scrollbarCompensation: {
      attribute: 'scrollbar-compensation',
      converter: defaultTrueConverter,
    },
    transition: {},
    duration: { type: Number },
    easing: {},
    zoomFromThumb: { type: Boolean, attribute: 'zoom-from-thumb' },
    history: { type: Boolean },
    hashFormat: { attribute: 'hash-format' },
    modal: { converter: defaultTrueConverter },
    mode: { reflect: true },
    group: {},
    zIndex: { type: Number, attribute: 'z-index' },
    ambient: { type: Boolean },
    ambientBlur: { type: Number, attribute: 'ambient-blur' },
    expanded: { type: Boolean, reflect: true },
    padding: {},
    responsive: { converter: defaultTrueConverter },
    fit: {},
    typeRules: { type: Array },
    templates: { attribute: false },
    fallback: {},
    loop: { type: Boolean },
    keyboard: { converter: defaultTrueConverter },
    keymap: { type: Object },
    swipe: { converter: defaultTrueConverter },
    dragThreshold: { type: Number, attribute: 'drag-threshold' },
    thumbnails: { type: Boolean },
    thumbPosition: { attribute: 'thumb-position' },
    thumbSize: { type: Number, attribute: 'thumb-size' },
    thumbSource: { attribute: false },
    preload: { type: Number },
    cacheSize: { type: Number, attribute: 'cache-size' },
    autoplay: { type: Boolean },
    interval: { type: Number },
    loadMore: { attribute: false },
    hasMore: { type: Boolean, attribute: 'has-more' },
    filter: {},
    selectable: { type: Boolean },
    selection: { type: Array },
    compare: { type: Boolean },
    comparePair: { type: Array, attribute: 'compare-pair' },
    zoomable: { converter: defaultTrueConverter },
    wheelZoom: { attribute: 'wheel-zoom', converter: defaultTrueConverter },
    minZoom: { type: Number, attribute: 'min-zoom' },
    maxZoom: { type: Number, attribute: 'max-zoom' },
    zoomStep: { type: Number, attribute: 'zoom-step' },
    doubleTap: { attribute: 'double-tap' },
    panLimit: { attribute: 'pan-limit', converter: defaultTrueConverter },
    inertia: { type: Boolean },
    minimap: { type: Boolean },
    minimapPosition: { attribute: 'minimap-position' },
    gestures: { type: Array },
    keepView: { type: Boolean, attribute: 'keep-view' },
    inspector: { type: Boolean },
    zoomMedia: { type: Boolean, attribute: 'zoom-media' },
    lockPlayer: { type: Boolean, attribute: 'lock-player' },
    captionPosition: { attribute: 'caption-position' },
    toolbar: { converter: defaultTrueConverter },
    toolbarItems: { type: Array, attribute: 'toolbar-items' },
    autoHide: { type: Boolean, attribute: 'auto-hide' },
    infoPanel: { type: Boolean, attribute: 'info-panel' },
    infoFields: { type: Array, attribute: 'info-fields' },
    indicator: {},
    actions: { type: Array },
    contextMenuItems: { type: Array, attribute: 'context-menu-items' },
    watermark: {},
    watermarkOpacity: { type: Number, attribute: 'watermark-opacity' },
    printLayout: { attribute: 'print-layout' },
    lazy: { converter: defaultTrueConverter },
    crossOrigin: { attribute: 'cross-origin' },
    refreshSource: { attribute: false },
    persistKey: { attribute: 'persist-key' },
    label: {},
    locale: {},
    messages: { type: Object },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    numberingSystem: { attribute: 'numbering-system' },
    currency: {},
    unit: {},
    unitSystem: { attribute: 'unit-system' },
    collator: { type: Boolean },
    abbreviate: { type: Boolean },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    bidi: {},
    writingMode: { attribute: 'writing-mode' },
    lineHeight: { type: Number, attribute: 'line-height' },
    announce: { converter: defaultTrueConverter },
    announceLevel: { attribute: 'announce-level' },
    textAlternative: { attribute: 'text-alternative' },
    changeSummary: { type: Boolean, attribute: 'change-summary' },
    showKeymap: { type: Boolean, attribute: 'show-keymap' },
    keyboardAlternatives: { type: Boolean, attribute: 'keyboard-alternatives' },
    showOnFocus: { type: Boolean, attribute: 'show-on-focus' },
    forcedColors: { attribute: 'forced-colors' },
    motion: {},
    touchTargets: { attribute: 'touch-targets' },
    theme: {},
    brand: {},
    palette: {},
    size: { reflect: true },
    density: { reflect: true },
    fontScale: { type: Number, attribute: 'font-scale' },
    nonce: {},
    adapter: { attribute: false },
    renderBudget: { type: Number, attribute: 'render-budget' },
    loadFeature: { attribute: false },
    loading: { type: Boolean },
    invalid: { type: Boolean, reflect: true },
    error: {},
    emptyContent: { attribute: 'empty-content' },
    resizeMode: { attribute: 'resize-mode' },
    minSize: { type: Number, attribute: 'min-size' },
    testid: { attribute: 'data-testid' },
    clock: { attribute: false },
  };

  declare items: readonly WarLightboxItem[];
  declare index: number;
  declare opened: boolean;
  declare trigger: string;
  declare selector: string;
  declare backdrop: string;
  declare backdropOpacity: number | null;
  declare closeOnBackdrop: boolean;
  declare closeOnEscape: boolean;
  declare closeOnSwipe: boolean;
  declare lockScroll: boolean;
  declare scrollbarCompensation: boolean;
  declare transition: 'fade' | 'slide' | 'zoom' | 'none';
  declare duration: number;
  declare easing: string;
  declare zoomFromThumb: boolean;
  declare history: boolean;
  declare hashFormat: string;
  declare modal: boolean;
  declare mode: 'overlay' | 'dock';
  declare group: string;
  declare zIndex: number | null;
  declare ambient: boolean;
  declare ambientBlur: number;
  declare expanded: boolean;
  declare padding: string;
  declare responsive: boolean;
  declare fit: 'contain' | 'cover' | 'none';
  declare typeRules: readonly WarLightboxTypeRule[] | null;
  declare templates: Partial<
    Record<WarLightboxType, WarLightboxTemplate>
  > | null;
  declare fallback: string;
  declare loop: boolean;
  declare keyboard: boolean;
  declare keymap: Record<string, string> | null;
  declare swipe: boolean;
  declare dragThreshold: number;
  declare thumbnails: boolean;
  declare thumbPosition: 'bottom' | 'start' | 'end';
  declare thumbSize: number | null;
  declare thumbSource: ((item: WarLightboxItem) => string) | null;
  declare preload: number;
  declare cacheSize: number;
  declare autoplay: boolean;
  declare interval: number;
  declare loadMore: WarLightboxLoader | null;
  declare hasMore: boolean;
  declare filter: string;
  declare selectable: boolean;
  declare selection: readonly number[];
  declare compare: boolean;
  declare comparePair: readonly number[] | null;
  declare zoomable: boolean;
  declare wheelZoom: boolean;
  declare minZoom: number;
  declare maxZoom: number;
  declare zoomStep: number;
  declare doubleTap: 'zoom' | 'toggle' | 'none';
  declare panLimit: boolean;
  declare inertia: boolean;
  declare minimap: boolean;
  declare minimapPosition: 'bottom-start' | 'top-end';
  declare gestures: readonly ('swipe' | 'pan' | 'close')[] | null;
  declare keepView: boolean;
  declare inspector: boolean;
  declare zoomMedia: boolean;
  declare lockPlayer: boolean;
  declare captionPosition: 'bottom' | 'overlay' | 'top' | 'hidden';
  declare toolbar: boolean;
  declare toolbarItems: readonly WarLightboxToolbarItem[] | null;
  declare autoHide: boolean;
  declare infoPanel: boolean;
  declare infoFields: readonly string[] | null;
  declare indicator: 'number' | 'dots' | 'bar' | 'none';
  declare actions: readonly WarLightboxAction[] | null;
  declare contextMenuItems: readonly WarLightboxAction[] | null;
  declare watermark: string;
  declare watermarkOpacity: number | null;
  declare printLayout: 'slide' | 'sheet';
  declare lazy: boolean;
  declare crossOrigin: string;
  declare refreshSource: ((item: WarLightboxItem) => Promise<string>) | null;
  declare persistKey: string;
  declare label: string;
  declare locale: string;
  declare messages: Record<string, string> | null;
  declare numberFormat: WarLightboxNumberFormat | null;
  declare dateFormat: WarLightboxDateFormat | null;
  declare calendar: string;
  declare timeZone: string;
  declare numberingSystem: string;
  declare currency: string;
  declare unit: string;
  declare unitSystem: 'metric' | 'imperial';
  declare collator: boolean;
  declare abbreviate: boolean;
  declare pseudoLocale: boolean;
  declare bidi: 'auto' | 'isolate' | 'off';
  declare writingMode: 'horizontal-tb' | 'vertical-rl';
  declare lineHeight: number | null;
  declare announce: boolean;
  declare announceLevel: 'off' | 'minimal' | 'normal' | 'verbose';
  declare textAlternative: 'sr-only' | 'visible' | 'hidden';
  declare changeSummary: boolean;
  declare showKeymap: boolean;
  declare keyboardAlternatives: boolean;
  declare showOnFocus: boolean;
  declare forcedColors: 'auto' | 'active';
  declare motion: 'auto' | 'reduce' | 'full';
  declare touchTargets: 'auto' | 'comfortable' | 'large';
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';
  declare brand: string;
  declare palette: WarLightboxPalette;
  declare size: 'sm' | 'md' | 'lg';
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare fontScale: number | null;
  declare nonce: string;
  declare adapter: WarLightboxAdapter<never> | null;
  declare renderBudget: number;
  declare loadFeature: (() => Promise<WarLightboxTemplate>) | null;
  declare loading: boolean;
  declare invalid: boolean;
  declare error: string;
  declare emptyContent: string;
  declare resizeMode: 'auto' | 'none';
  declare minSize: number;
  declare testid: string | null;
  declare clock: (() => number) | null;

  /** Last 50 events of this element, for tests and debugging. */
  readonly eventLog: { type: string; at: number; detail: unknown }[] = [];

  private readonly localize = new LocalizeController(this, catalog);
  private readonly live = new LiveRegionController(this);
  private view: WarLightboxView = initialView();
  private release: (() => void) | null = null;
  private opener: Element | null = null;
  private pointers = new Map<number, { x: number; y: number }>();
  private drag: {
    x: number;
    y: number;
    viewX: number;
    viewY: number;
    pan: number;
    distance: number;
    zoom: number;
    vx: number;
    vy: number;
    at: number;
  } | null = null;
  private panel: 'help' | 'menu' | 'overview' | null = null;
  private showInfo: boolean | null = null;
  private popup = '';
  private playing = false;
  private direction_ = 1;
  private failed = new Set<number>();
  private loaded = new Set<number>();
  private cache = new Map<string, HTMLImageElement>();
  private sources = new Map<number, string>();
  private refreshed = new Set<number>();
  private page = 1;
  private reveal = 50;
  private mapLoaded = false;
  private status = '';
  private pixel = '';
  private printing = false;
  private fetching = false;
  private thrown = '';
  private visited: number[] = [];
  private stats: Record<string, number> = {};
  private timers = new Map<string, ReturnType<typeof setTimeout>>();
  private renders = 0;
  private lastRenderMs = 0;
  private renderStart = 0;
  private narrow = false;
  private lazyRequested = false;
  private lazyTemplate: WarLightboxTemplate | null = null;
  private request = 0;

  constructor() {
    super();
    this.items = [];
    this.index = 0;
    this.opened = false;
    this.trigger = this.selector = this.backdrop = '';
    this.backdropOpacity = null;
    this.closeOnBackdrop = this.closeOnEscape = true;
    this.closeOnSwipe = false;
    this.lockScroll = this.scrollbarCompensation = true;
    this.transition = 'fade';
    this.duration = 200;
    this.easing = 'ease';
    this.zoomFromThumb = this.history = false;
    this.hashFormat = 'slide-{index}';
    this.modal = true;
    this.mode = 'overlay';
    this.group = '';
    this.zIndex = null;
    this.ambient = false;
    this.ambientBlur = 40;
    this.expanded = false;
    this.padding = '';
    this.responsive = true;
    this.fit = 'contain';
    this.typeRules = null;
    this.templates = null;
    this.fallback = '';
    this.loop = false;
    this.keyboard = this.swipe = true;
    this.keymap = null;
    this.dragThreshold = 60;
    this.thumbnails = false;
    this.thumbPosition = 'bottom';
    this.thumbSize = null;
    this.thumbSource = null;
    this.preload = 1;
    this.cacheSize = 10;
    this.autoplay = false;
    this.interval = 4000;
    this.loadMore = null;
    this.hasMore = false;
    this.filter = '';
    this.selectable = this.compare = false;
    this.selection = [];
    this.comparePair = null;
    this.zoomable = this.wheelZoom = true;
    this.minZoom = 1;
    this.maxZoom = 5;
    this.zoomStep = 1.5;
    this.doubleTap = 'toggle';
    this.panLimit = true;
    this.inertia = this.minimap = false;
    this.minimapPosition = 'bottom-start';
    this.gestures = null;
    this.keepView = this.inspector = false;
    this.zoomMedia = this.lockPlayer = false;
    this.captionPosition = 'bottom';
    this.toolbar = true;
    this.toolbarItems = null;
    this.autoHide = this.infoPanel = false;
    this.infoFields = null;
    this.indicator = 'number';
    this.actions = this.contextMenuItems = null;
    this.watermark = '';
    this.watermarkOpacity = null;
    this.printLayout = 'slide';
    this.lazy = true;
    this.crossOrigin = '';
    this.refreshSource = null;
    this.persistKey = this.label = this.locale = '';
    this.messages = this.numberFormat = this.dateFormat = null;
    this.calendar = this.timeZone = this.numberingSystem = '';
    this.currency = this.unit = '';
    this.unitSystem = 'metric';
    this.collator = this.abbreviate = this.pseudoLocale = false;
    this.bidi = 'auto';
    this.writingMode = 'horizontal-tb';
    this.lineHeight = null;
    this.announce = true;
    this.announceLevel = 'normal';
    this.textAlternative = 'sr-only';
    this.changeSummary = this.showKeymap = false;
    this.keyboardAlternatives = this.showOnFocus = false;
    this.forcedColors = 'auto';
    this.motion = 'auto';
    this.touchTargets = 'auto';
    this.theme = 'auto';
    this.brand = this.nonce = '';
    this.palette = '';
    this.size = 'md';
    this.density = 'comfortable';
    this.fontScale = null;
    this.adapter = null;
    this.renderBudget = 16;
    this.loadFeature = null;
    this.loading = this.invalid = false;
    this.error = this.emptyContent = '';
    this.resizeMode = 'auto';
    this.minSize = 480;
    this.testid = null;
    this.clock = null;
  }

  static setMessages(
    locale: string,
    messages: Record<string, string>,
  ): Record<string, string[]> {
    return catalog.register(locale, messages);
  }

  static createTheme(brand: BrandInput): BrandTheme {
    const theme = createTheme(brand);
    theme.tokens['--war-lightbox-accent'] =
      theme.tokens['--war-color-primary'] ?? '';
    return theme;
  }

  static exportTokens(
    theme: 'light' | 'dark' | 'high-contrast' = 'light',
  ): string {
    const own = [
      'width',
      'height',
      'surface',
      'text',
      'accent',
      'backdrop',
      'backdrop-opacity',
      'radius',
      'gap',
      'duration',
      'thumb-size',
      'control-size',
    ]
      .map((name) => `  /* --war-lightbox-${name} */`)
      .join('\n');
    return `${exportTokens(theme, ':root', { components: false })}\n:root {\n${own}\n}\n`;
  }

  /** Registers the element again under another tag, for micro-frontends. */
  static registerAs(prefix: string, registry?: CustomElementRegistry): string {
    return defineWarElement('lightbox', class extends WarLightbox {}, {
      prefix,
      registry,
    });
  }

  static readonly referenceStates: readonly Record<string, string>[] = [
    {},
    { thumbnails: '' },
    { 'info-panel': '' },
    { indicator: 'dots' },
    { size: 'sm' },
    { theme: 'high-contrast' },
  ];

  static getSharedObserverStats(): { observers: number; targets: number } {
    return { observers: sizeObserver ? 1 : 0, targets: sizeTargets.size };
  }

  // ---- model ---------------------------------------------------------------

  /** Items of the current set (`group` filters by `item.group`). */
  get slides(): readonly WarLightboxItem[] {
    const group = this.group;
    return group && this.items.some((i) => i.group !== undefined)
      ? this.items.filter((i) => i.group === group)
      : this.items;
  }

  get current(): WarLightboxItem | undefined {
    return this.slides[this.index];
  }

  get zoomLevel(): number {
    return this.view.zoom;
  }

  /** The type the element detects for `item`, using its `typeRules`. Read-only. */
  typeOf(item: WarLightboxItem): WarLightboxType {
    return detectType(item, this.typeRules ?? []);
  }

  private get language(): string {
    return this.locale || this.localize.locale;
  }

  private text(key: string, values: MessageValues = {}): string {
    const own = this.messages?.[key];
    let text =
      own === undefined ? catalog.format(key, this.language, values) : own;
    if (own !== undefined)
      for (const [name, value] of Object.entries(values))
        text = text.split(`{${name}}`).join(String(value));
    return this.pseudoLocale
      ? pseudoLocalizeText(text, { expand: true, accent: true })
      : text;
  }

  /** Formats numbers and dates the way the information panel shows them. */
  format(value: unknown): string {
    const numbering = this.numberingSystem || undefined;
    try {
      if (value instanceof Date)
        return new Intl.DateTimeFormat(this.language, {
          calendar: this.calendar || undefined,
          numberingSystem: numbering,
          timeZone: this.timeZone || undefined,
          ...(this.dateFormat ?? { dateStyle: 'medium' }),
        }).format(value);
      if (typeof value === 'number') {
        let amount = value;
        let unit = this.unit;
        if (unit === 'kilometer' && this.unitSystem === 'imperial') {
          amount = value * 0.621371;
          unit = 'mile';
        }
        return new Intl.NumberFormat(this.language, {
          numberingSystem: numbering,
          ...(this.currency
            ? { style: 'currency', currency: this.currency }
            : unit
              ? { style: 'unit', unit, maximumFractionDigits: 1 }
              : {}),
          ...(this.abbreviate ? { notation: 'compact' } : {}),
          ...(this.numberFormat ?? {}),
        }).format(amount);
      }
      return typeof value === 'string' ? value : '';
    } catch (error) {
      this.fail(error);
      return String(value);
    }
  }

  private digits(count: number): string {
    return new Intl.NumberFormat(this.language, {
      numberingSystem: this.numberingSystem || undefined,
    }).format(count);
  }

  private name(index = this.index): string {
    const item = this.slides[index];
    return item?.title || item?.alt || item?.caption || String(index + 1);
  }

  private get counterText(): string {
    return this.text('lightboxCounter', {
      index: this.digits(this.index + 1),
      count: this.digits(this.slides.length),
    });
  }

  /** The current slide as text. */
  describe(): string {
    const item = this.current;
    if (!item) return this.text('lightboxEmpty');
    return [
      this.name(),
      item.caption !== this.name() ? item.caption : '',
      this.counterText,
    ]
      .filter(Boolean)
      .join('. ');
  }

  /** Where the viewer has moved since it opened. */
  describeChanges(): string {
    const first = this.visited[0];
    if (first === undefined || this.visited.length < 2) return '';
    return `${this.text('lightboxChanged', {
      from: this.name(first),
      to: this.name(),
    })}. ${this.text('lightboxViewed', { count: new Set(this.visited).size })}`;
  }

  private now(): number {
    return this.clock ? this.clock() : Date.now();
  }

  private send(name: string, detail: unknown, cancelable = false): boolean {
    this.eventLog.push({ type: `war-${name}`, at: this.now(), detail });
    if (this.eventLog.length > 50) this.eventLog.shift();
    return this.emit(name, detail, { cancelable });
  }

  private count(action: string): void {
    this.stats[action] = (this.stats[action] ?? 0) + 1;
    this.send('interaction', { action, index: this.index });
  }

  /** Local usage counts; nothing leaves the page. */
  getStats(): Record<string, number> {
    return { ...this.stats };
  }

  private fail(error: unknown): void {
    const message = error instanceof Error ? error.message : String(error);
    if (this.thrown === message) return;
    this.thrown = message;
    queueMicrotask(() => {
      this.send('error', { message });
      this.requestUpdate();
    });
  }

  private speak(
    message: string,
    level: 'minimal' | 'normal' | 'verbose' = 'normal',
  ): void {
    const order = ['off', 'minimal', 'normal', 'verbose'];
    if (
      !this.announce ||
      order.indexOf(this.announceLevel) < order.indexOf(level)
    )
      return;
    this.live.announce(message);
    this.send('announce', { message });
  }

  private later(key: string, run: () => void, ms: number): void {
    clearTimeout(this.timers.get(key));
    this.timers.set(
      key,
      setTimeout(() => {
        this.timers.delete(key);
        run();
      }, ms),
    );
  }

  private say(message: string): void {
    this.status = message;
    this.speak(message, 'minimal');
    this.requestUpdate();
  }

  // ---- open and close ------------------------------------------------------

  private get dialog(): HTMLDialogElement | null {
    return this.renderRoot?.querySelector('dialog') ?? null;
  }

  /** Opens at a slide; `origin` is the thumbnail to grow from. */
  open(
    index = this.index,
    cause: WarLightboxCause = 'api',
    origin?: Element,
  ): boolean {
    if (!this.send('before-open', { index, cause }, true)) return false;
    this.opener = origin ?? this.ownerDocument.activeElement;
    this.index = Math.max(0, Math.min(this.slides.length - 1, index));
    this.visited = [this.index];
    this.opened = true;
    this.count('open');
    this.send('open', { index: this.index, cause });
    this.send('open-change', { open: true, reason: cause });
    this.speak(
      this.text('lightboxShown', {
        name: this.name(),
        index: this.index + 1,
        count: this.slides.length,
      }),
    );
    return true;
  }

  close(cause: WarLightboxCause = 'api'): boolean {
    if (!this.opened) return false;
    if (!this.send('before-close', { index: this.index, cause }, true))
      return false;
    this.opened = false;
    this.count('close');
    this.send('close', { index: this.index, cause });
    this.send('open-change', { open: false, reason: cause });
    return true;
  }

  private show(): void {
    const dialog = this.dialog;
    if (!dialog || dialog.open) return;
    if (this.zoomFromThumb && this.opener?.getBoundingClientRect) {
      const box = this.opener.getBoundingClientRect();
      const view = this.ownerDocument.defaultView!;
      dialog.style.setProperty(
        '--from-x',
        `${box.x + box.width / 2 - view.innerWidth / 2}px`,
      );
      dialog.style.setProperty(
        '--from-y',
        `${box.y + box.height / 2 - view.innerHeight / 2}px`,
      );
      dialog.style.setProperty(
        '--from-scale',
        String(Math.max(0.05, box.width / (view.innerWidth || 1))),
      );
    }
    const modal = this.modal && this.mode !== 'dock';
    if (modal && typeof dialog.showModal === 'function') dialog.showModal();
    else if (typeof dialog.show === 'function') dialog.show();
    else dialog.setAttribute('open', '');
    stack.push(this);
    if (modal && this.lockScroll) {
      const doc = this.ownerDocument;
      const bar =
        (doc.defaultView?.innerWidth ?? 0) - doc.documentElement.clientWidth;
      const style = doc.documentElement.style;
      const before = style.paddingInlineEnd;
      if (this.scrollbarCompensation && bar > 0)
        style.paddingInlineEnd = `${bar}px`;
      const unlock = lockScroll(doc);
      this.release = () => {
        unlock();
        style.paddingInlineEnd = before;
      };
    }
    this.renderRoot.querySelector<HTMLElement>('.close')?.focus();
    if (this.autoplay) this.play();
    this.writeHistory();
    void this.fetchMore();
    this.preloadNeighbours();
  }

  private hide(): void {
    const dialog = this.dialog;
    const at = stack.indexOf(this);
    if (at >= 0) stack.splice(at, 1);
    if (dialog?.open) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
    this.release?.();
    this.release = null;
    this.pause();
    this.panel = null;
    this.printing = false;
    if (this.history) this.clearHash();
    if (this.ownerDocument.fullscreenElement === this)
      void this.ownerDocument.exitFullscreen?.();
    (this.opener as HTMLElement | null)?.focus?.();
  }

  /** The address that reopens the current slide. */
  getUrl(): string {
    const location = this.ownerDocument.defaultView?.location;
    const base = location?.href.split('#')[0] ?? '';
    return `${base}#${this.hashFormat
      .replace('{index}', String(this.index + 1))
      .replace('{id}', String(this.current?.id ?? this.index + 1))}`;
  }

  private writeHistory(): void {
    const view = this.ownerDocument.defaultView;
    if (!this.history || !view) return;
    view.history.replaceState(view.history.state, '', this.getUrl());
  }

  private clearHash(): void {
    const view = this.ownerDocument.defaultView;
    view?.history.replaceState(
      view.history.state,
      '',
      view.location.href.split('#')[0],
    );
  }

  /** Opens the slide named by the address, if any. */
  openFromUrl(url?: string): boolean {
    const hash = (
      url ??
      this.ownerDocument.defaultView?.location.href ??
      ''
    ).split('#')[1];
    if (!hash) return false;
    for (let i = 0; i < this.slides.length; i += 1) {
      const expected = this.hashFormat
        .replace('{index}', String(i + 1))
        .replace('{id}', String(this.slides[i]!.id ?? i + 1));
      if (hash === expected) return this.open(i, 'history');
    }
    return false;
  }

  async enterFullscreen(): Promise<void> {
    this.expanded = true;
    try {
      await this.requestFullscreen?.();
    } catch {
      // Embedded pages may refuse; the expanded layout still fills the window.
    }
  }

  async exitFullscreen(): Promise<void> {
    this.expanded = false;
    if (this.ownerDocument.fullscreenElement)
      await this.ownerDocument.exitFullscreen?.();
  }

  // ---- navigation ----------------------------------------------------------

  goTo(index: number, cause: WarLightboxCause = 'api'): boolean {
    const next = Math.max(0, Math.min(this.slides.length - 1, index));
    if (next === this.index || !this.slides.length) return false;
    this.direction_ = next > this.index ? 1 : -1;
    this.renderRoot
      ?.querySelectorAll<HTMLMediaElement>('.stage video, .stage audio')
      .forEach((media) => media.pause?.());
    this.index = next;
    this.visited.push(next);
    if (!this.keepView) this.view = initialView();
    this.page = 1;
    this.reveal = 50;
    this.popup = '';
    this.pixel = '';
    this.mapLoaded = false;
    this.panel = null;
    this.count('change');
    this.send('change', {
      index: next,
      item: this.slides[next]!,
      cause,
    } satisfies WarLightboxChangeDetail);
    this.speak(
      this.text('lightboxShown', {
        name: this.name(),
        index: next + 1,
        count: this.slides.length,
      }),
    );
    if (this.opened) this.writeHistory();
    this.preloadNeighbours();
    void this.fetchMore();
    return true;
  }

  next(cause: WarLightboxCause = 'api'): boolean {
    return this.goTo(
      stepIndex(this.index, 1, this.slides.length, this.loop),
      cause,
    );
  }

  previous(cause: WarLightboxCause = 'api'): boolean {
    return this.goTo(
      stepIndex(this.index, -1, this.slides.length, this.loop),
      cause,
    );
  }

  /** Changes one item in place. */
  updateItem(index: number, changes: WarLightboxItem): void {
    const target = this.slides[index];
    this.items = this.items.map((item) =>
      item === target ? { ...item, ...changes } : item,
    );
    this.failed.delete(index);
    this.sources.delete(index);
  }

  appendItems(items: readonly WarLightboxItem[]): void {
    this.items = [...this.items, ...items];
  }

  /** Opens another set. */
  setGroup(group: string): void {
    this.group = group;
    this.index = 0;
    this.send('group-change', { group });
  }

  private async fetchMore(): Promise<void> {
    if (
      !this.loadMore ||
      !this.hasMore ||
      this.fetching ||
      this.index < this.items.length - 2
    )
      return;
    this.fetching = true;
    const request = this.request;
    this.requestUpdate();
    try {
      const page = await this.loadMore(this.items.length, this.filter);
      if (request !== this.request) return;
      this.items = [...this.items, ...page.items];
      this.hasMore = page.hasMore;
    } catch (error) {
      this.fail(error);
    } finally {
      this.fetching = false;
      this.requestUpdate();
    }
  }

  /** Reloads the set from `loadMore` for the current filter. */
  async reload(): Promise<void> {
    if (!this.loadMore) return;
    const request = ++this.request;
    this.loading = true;
    try {
      const page = await this.loadMore(0, this.filter);
      if (request !== this.request) return;
      this.items = page.items;
      this.hasMore = page.hasMore;
      this.index = 0;
      this.thrown = '';
    } catch (error) {
      this.fail(error);
    } finally {
      if (request === this.request) this.loading = false;
    }
  }

  private source(index: number): string {
    return safeUrl(this.sources.get(index) ?? this.slides[index]?.src);
  }

  private preloadNeighbours(): void {
    const view = this.ownerDocument.defaultView;
    if (!view) return;
    for (let step = 1; step <= this.preload; step += 1)
      for (const at of [this.index + step, this.index - step]) {
        const item = this.slides[at];
        if (!item || this.typeOf(item) !== 'image') continue;
        const src = this.source(at);
        if (!src || this.cache.has(src)) continue;
        const image = new view.Image();
        image.src = src;
        this.cache.set(src, image);
        while (this.cache.size > this.cacheSize)
          this.cache.delete(this.cache.keys().next().value as string);
      }
  }

  /** Addresses currently held ready. */
  get preloaded(): string[] {
    return [...this.cache.keys()];
  }

  play(): void {
    this.playing = true;
    const tick = () => {
      if (!this.playing) return;
      const moved = this.next('autoplay');
      if (moved) this.later('slideshow', tick, this.interval);
      else this.pause();
    };
    this.later('slideshow', tick, this.interval);
    this.requestUpdate();
  }

  pause(): void {
    this.playing = false;
    clearTimeout(this.timers.get('slideshow'));
    this.timers.delete('slideshow');
    this.requestUpdate();
  }

  toggleSelected(index = this.index): void {
    const chosen = new Set(this.selection);
    if (chosen.has(index)) chosen.delete(index);
    else chosen.add(index);
    this.selection = [...chosen].sort((a, b) => a - b);
    this.send('selection-change', { selection: this.selection });
  }

  // ---- zoom ----------------------------------------------------------------

  private get stageBox(): DOMRect | undefined {
    return this.renderRoot?.querySelector('.stage')?.getBoundingClientRect();
  }

  private setView(view: WarLightboxView): void {
    const box = this.stageBox;
    const next =
      this.panLimit && box ? clampPan(view, box.width, box.height) : view;
    const changed = next.zoom !== this.view.zoom;
    this.view = next;
    if (changed) this.send('zoom-change', { zoom: next.zoom });
    this.requestUpdate();
  }

  private get canZoom(): boolean {
    const item = this.current;
    if (!item || !this.zoomable) return false;
    const type = this.typeOf(item);
    return (
      type === 'image' ||
      (this.zoomMedia && (type === 'video' || type === 'iframe'))
    );
  }

  zoomTo(zoom: number, x = 0, y = 0): void {
    if (!this.canZoom) return;
    const level = Math.min(this.maxZoom, Math.max(this.minZoom, zoom));
    this.setView(zoomAround(this.view, level, x, y));
  }

  zoomIn(): void {
    this.zoomTo(this.view.zoom * this.zoomStep);
  }

  zoomOut(): void {
    this.zoomTo(this.view.zoom / this.zoomStep);
  }

  panBy(x: number, y: number): void {
    this.setView({ ...this.view, x: this.view.x + x, y: this.view.y + y });
  }

  rotate(degrees = 90): void {
    this.setView({ ...this.view, rotation: this.view.rotation + degrees });
  }

  flip(axis: 'x' | 'y' = 'x'): void {
    const key = axis === 'x' ? 'flipX' : 'flipY';
    this.setView({ ...this.view, [key]: !this.view[key] });
  }

  resetView(): void {
    this.setView(initialView());
  }

  // ---- information ---------------------------------------------------------

  async copyLink(): Promise<boolean> {
    try {
      await this.ownerDocument.defaultView!.navigator.clipboard.writeText(
        this.getUrl(),
      );
      this.say(this.text('lightboxCopied'));
      return true;
    } catch {
      this.say(this.getUrl());
      return false;
    }
  }

  async share(): Promise<boolean> {
    const navigator = this.ownerDocument.defaultView?.navigator;
    if (navigator?.share) {
      try {
        await navigator.share({ title: this.name(), url: this.getUrl() });
        this.say(this.text('lightboxShared'));
        return true;
      } catch {
        return false;
      }
    }
    return this.copyLink();
  }

  openOriginal(): string {
    const url = this.source(this.index);
    if (url) this.ownerDocument.defaultView?.open(url, '_blank', 'noopener');
    return url;
  }

  /** Prints the current slide, or every item with `print-layout="sheet"`. */
  print(): void {
    this.printing = true;
    this.requestUpdate();
    this.count('print');
    void this.updateComplete.then(() => {
      const view = this.ownerDocument.defaultView;
      const frame = this.ownerDocument.createElement('iframe');
      frame.style.cssText =
        'position:fixed;inline-size:0;block-size:0;border:0';
      this.ownerDocument.body.append(frame);
      const doc = frame.contentDocument;
      if (!doc || !view) {
        frame.remove();
        return;
      }
      const indexes =
        this.printLayout === 'sheet'
          ? this.slides.map((_, i) => i)
          : [this.index];
      for (const i of indexes) {
        const figure = doc.createElement('figure');
        const image = doc.createElement('img');
        image.src = this.source(i);
        image.alt = this.name(i);
        image.style.maxWidth = this.printLayout === 'sheet' ? '30%' : '100%';
        const caption = doc.createElement('figcaption');
        caption.textContent = this.name(i);
        figure.append(image, caption);
        doc.body.append(figure);
      }
      this.later(
        'print',
        () => {
          frame.contentWindow?.print?.();
          frame.remove();
        },
        300,
      );
    });
  }

  /** A printable contact sheet of the set as HTML text. */
  exportSet(): string {
    const escape = (text: string) =>
      text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
    const figures = this.slides
      .map(
        (item, i) =>
          `<figure><img src="${escape(safeUrl(item.thumb ?? item.src))}" alt="${escape(this.name(i))}" width="200"><figcaption>${i + 1}. ${escape(this.name(i))}</figcaption></figure>`,
      )
      .join('\n');
    return `<!doctype html>\n<title>${escape(this.label || this.text('lightboxLabel'))}</title>\n${figures}\n`;
  }

  showHelp(): void {
    this.panel = this.panel === 'help' ? null : 'help';
    this.requestUpdate();
  }

  showOverview(): void {
    this.panel = this.panel === 'overview' ? null : 'overview';
    this.requestUpdate();
  }

  toggleInfo(): void {
    this.showInfo = !(this.showInfo ?? this.infoPanel);
    this.savePreferences();
    this.requestUpdate();
  }

  // ---- state ---------------------------------------------------------------

  getState(): WarLightboxState {
    return {
      open: this.opened,
      index: this.index,
      zoom: this.view.zoom,
      x: this.view.x,
      y: this.view.y,
      rotation: this.view.rotation,
      selection: [...this.selection],
      group: this.group,
    };
  }

  setState(state: Partial<WarLightboxState>): void {
    if (state.group !== undefined) this.group = state.group;
    if (state.index !== undefined) this.index = state.index;
    if (state.selection) this.selection = [...state.selection];
    this.view = {
      ...this.view,
      zoom: state.zoom ?? this.view.zoom,
      x: state.x ?? this.view.x,
      y: state.y ?? this.view.y,
      rotation: state.rotation ?? this.view.rotation,
    };
    if (state.open === true && !this.opened) this.open(this.index);
    if (state.open === false) this.close();
    this.requestUpdate();
  }

  private savePreferences(): void {
    if (!this.persistKey) return;
    try {
      localStorage.setItem(
        this.persistKey,
        JSON.stringify({
          info: this.showInfo,
          thumbnails: this.thumbnails,
          captionPosition: this.captionPosition,
        }),
      );
    } catch {
      // Storage can be blocked.
    }
  }

  private restorePreferences(): void {
    if (!this.persistKey) return;
    try {
      const saved = JSON.parse(
        localStorage.getItem(this.persistKey) ?? 'null',
      ) as {
        info: boolean | null;
        thumbnails: boolean;
        captionPosition: WarLightbox['captionPosition'];
      } | null;
      if (!saved) return;
      this.showInfo = saved.info;
      this.thumbnails = saved.thumbnails;
      this.captionPosition = saved.captionPosition;
    } catch {
      // Ignore damaged preferences.
    }
  }

  resetPreferences(): void {
    try {
      if (this.persistKey) localStorage.removeItem(this.persistKey);
    } catch {
      // Storage can be blocked.
    }
    this.showInfo = null;
    this.thumbnails = false;
    this.captionPosition = 'bottom';
  }

  /** The items through `adapter.fromModel`, or the plain array. */
  get model(): unknown {
    return this.adapter ? this.adapter.fromModel(this.items) : this.items;
  }

  set model(source: unknown) {
    this.items = this.adapter
      ? this.adapter.toModel(source as never)
      : (source as WarLightboxItem[]);
  }

  /** Items made from links (`<a href>`) under `root`. */
  fromLinks(root: ParentNode = this, selector = this.selector || 'a[href]') {
    this.items = [...root.querySelectorAll<HTMLElement>(selector)].map(
      (node) => {
        const image = node.querySelector('img');
        return {
          src: node.getAttribute('href') ?? image?.getAttribute('src') ?? '',
          thumb: image?.getAttribute('src') ?? undefined,
          title: node.dataset['title'] ?? image?.alt ?? node.textContent.trim(),
          alt: image?.alt ?? node.textContent.trim(),
          caption: node.dataset['caption'],
        };
      },
    );
    return this.items;
  }

  diagnostics(): {
    renders: number;
    lastRenderMs: number;
    timers: number;
    cached: number;
    thumbs: number;
    items: number;
  } {
    return {
      renders: this.renders,
      lastRenderMs: this.lastRenderMs,
      timers: this.timers.size,
      cached: this.cache.size,
      thumbs: this.renderRoot.querySelectorAll('.thumbs button').length,
      items: this.items.length,
    };
  }

  /** Clears an error state and loads the failed slide again. */
  retry(): void {
    this.thrown = '';
    this.error = '';
    this.failed.delete(this.index);
    this.refreshed.delete(this.index);
    if (this.loadMore && !this.items.length) void this.reload();
    this.requestUpdate();
  }

  // ---- lifecycle -----------------------------------------------------------

  private readonly onTrigger = (event: Event): void => {
    if (!this.trigger) return;
    const target = (event.composedPath()[0] as Element).closest?.(this.trigger);
    if (!target) return;
    event.preventDefault();
    const all = [
      ...(this.getRootNode() as Document).querySelectorAll(this.trigger),
    ];
    const group = target.getAttribute('data-group') ?? '';
    if (group !== this.group && group) this.setGroup(group);
    const index = Number(
      target.getAttribute('data-index') ?? all.indexOf(target),
    );
    this.open(index, 'trigger', target);
  };

  override connectedCallback(): void {
    super.connectedCallback();
    const doc = this.ownerDocument;
    doc.addEventListener('click', this.onTrigger);
    this.disposables.add(() =>
      doc.removeEventListener('click', this.onTrigger),
    );
    const view = doc.defaultView;
    if (view?.ResizeObserver) {
      sizeObserver ??= new view.ResizeObserver((entries) => {
        for (const entry of entries) sizeTargets.get(entry.target)?.();
      });
      this.disposables.add(() => {
        const dialog = this.dialog;
        if (dialog) {
          sizeObserver?.unobserve(dialog);
          sizeTargets.delete(dialog);
        }
        if (!sizeTargets.size) {
          sizeObserver?.disconnect();
          sizeObserver = undefined;
        }
      });
    }
    this.disposables.add(() => {
      this.release?.();
      this.release = null;
      const at = stack.indexOf(this);
      if (at >= 0) stack.splice(at, 1);
      for (const timer of this.timers.values()) clearTimeout(timer);
      this.timers.clear();
      this.playing = false;
      this.request += 1;
    });
    if (!this.items.length && this.querySelector('a[href]')) this.fromLinks();
  }

  /** Closes, releases caches and timers, and removes the element. */
  destroy(): void {
    this.cache.clear();
    this.eventLog.length = 0;
    this.visited = [];
    this.remove();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    this.renderStart = performance.now();
    if (!this.hasUpdated) this.restorePreferences();
    if (changed.has('locale' as never) && this.locale)
      void catalog.load(this.locale).then(
        () => {
          this.requestUpdate();
          this.send('locale-change', { locale: this.locale });
        },
        () => undefined,
      );
    if (changed.has('loadMore' as never) && !this.items.length)
      void this.reload();
    if (changed.has('filter' as never) && this.hasUpdated) void this.reload();
  }

  protected override firstUpdated(): void {
    const dialog = this.dialog;
    if (dialog && sizeObserver) {
      sizeTargets.set(dialog, () => {
        const width = dialog.getBoundingClientRect().width;
        const narrow =
          this.resizeMode === 'auto' && width > 0 && width < this.minSize;
        if (narrow !== this.narrow) {
          this.narrow = narrow;
          requestAnimationFrame(() => this.requestUpdate());
        }
      });
      sizeObserver.observe(dialog);
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    this.renders += 1;
    this.lastRenderMs = performance.now() - this.renderStart;
    if (this.renderBudget > 0 && this.lastRenderMs > this.renderBudget)
      this.send('budget', {
        ms: this.lastRenderMs,
        budget: this.renderBudget,
      });
    if (changed.has('opened' as never)) {
      if (this.opened) this.show();
      else if (changed.get('opened' as never) !== undefined) this.hide();
    }
  }

  // ---- interaction ---------------------------------------------------------

  private onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (stack.at(-1) !== this && stack.length) return;
      if (this.panel || this.popup) {
        this.panel = null;
        this.popup = '';
        this.requestUpdate();
      } else if (this.closeOnEscape) this.close('keyboard');
      return;
    }
    if (!this.keyboard) return;
    const tag = (event.composedPath()[0] as Element).tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'VIDEO') return;
    const rtl = this.direction === 'rtl';
    const zoomed = this.view.zoom > 1;
    const defaults: Record<string, string> = {
      ArrowRight: zoomed ? 'pan-right' : rtl ? 'previous' : 'next',
      ArrowLeft: zoomed ? 'pan-left' : rtl ? 'next' : 'previous',
      ArrowUp: 'pan-up',
      ArrowDown: 'pan-down',
      Home: 'first',
      End: 'last',
      '+': 'zoom-in',
      '=': 'zoom-in',
      '-': 'zoom-out',
      '0': 'fit',
      r: 'rotate',
      i: 'info',
      f: 'fullscreen',
      '?': 'help',
      ' ': 'play',
    };
    const action = this.keymap?.[event.key] ?? defaults[event.key];
    if (!action || (event.key === ' ' && tag === 'BUTTON')) return;
    event.preventDefault();
    this.send('keymap', { key: event.key, action });
    this.run(action, 'keyboard');
  }

  private run(action: string, cause: WarLightboxCause): void {
    if (action === 'next') this.next(cause);
    else if (action === 'previous') this.previous(cause);
    else if (action === 'first') this.goTo(0, cause);
    else if (action === 'last') this.goTo(this.slides.length - 1, cause);
    else if (action === 'zoom-in') this.zoomIn();
    else if (action === 'zoom-out') this.zoomOut();
    else if (action === 'fit') this.resetView();
    else if (action === 'rotate') this.rotate();
    else if (action === 'info') this.toggleInfo();
    else if (action === 'fullscreen')
      void (this.expanded ? this.exitFullscreen() : this.enterFullscreen());
    else if (action === 'help') this.showHelp();
    else if (action === 'play')
      if (this.playing) this.pause();
      else this.play();
    else if (action === 'close') this.close(cause);
    else if (action.startsWith('pan-'))
      this.panBy(
        action === 'pan-left' ? 40 : action === 'pan-right' ? -40 : 0,
        action === 'pan-up' ? 40 : action === 'pan-down' ? -40 : 0,
      );
  }

  private spread(): number {
    const [a, b] = [...this.pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }

  private onPointerDown(event: PointerEvent): void {
    const target = event.composedPath()[0] as Element;
    if (target.closest('button, input, a, video, audio, iframe')) return;
    this.pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    this.drag = {
      x: event.clientX,
      y: event.clientY,
      viewX: this.view.x,
      viewY: this.view.y,
      pan: Number(
        this.renderRoot.querySelector<HTMLElement>('.panorama')?.dataset[
          'offset'
        ] ?? 0,
      ),
      distance: this.spread(),
      zoom: this.view.zoom,
      vx: 0,
      vy: 0,
      at: event.timeStamp,
    };
  }

  private allows(gesture: 'swipe' | 'pan' | 'close'): boolean {
    return !this.gestures || this.gestures.includes(gesture);
  }

  private onPointerMove(event: PointerEvent): void {
    if (this.inspector) this.inspect(event);
    const drag = this.drag;
    const last = this.pointers.get(event.pointerId);
    if (!drag || !last) return;
    const elapsed = Math.max(1, event.timeStamp - drag.at);
    drag.vx = (event.clientX - last.x) / elapsed;
    drag.vy = (event.clientY - last.y) / elapsed;
    drag.at = event.timeStamp;
    this.pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    if (this.pointers.size === 2 && drag.distance) {
      this.zoomTo((drag.zoom * this.spread()) / drag.distance);
      return;
    }
    const dx = event.clientX - drag.x;
    const panorama = this.renderRoot.querySelector<HTMLElement>('.panorama');
    if (panorama) {
      panorama.dataset['offset'] = String(drag.pan + dx);
      panorama.style.backgroundPositionX = `${drag.pan + dx}px`;
      return;
    }
    if (this.view.zoom > 1 && this.allows('pan'))
      this.setView({
        ...this.view,
        x: drag.viewX + dx,
        y: drag.viewY + event.clientY - drag.y,
      });
  }

  private onPointerUp(event: PointerEvent): void {
    const drag = this.drag;
    this.pointers.delete(event.pointerId);
    if (!drag || this.pointers.size) return;
    this.drag = null;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (this.renderRoot.querySelector('.panorama')) return;
    let won = 'tap';
    if (this.view.zoom > 1) {
      won = this.allows('pan') ? 'pan' : 'none';
      if (this.inertia && won === 'pan' && Math.hypot(drag.vx, drag.vy) > 0.2)
        this.glide(drag.vx * 16, drag.vy * 16);
    } else if (
      Math.abs(dx) > Math.abs(dy) &&
      Math.abs(dx) >= this.dragThreshold
    ) {
      won = this.swipe && this.allows('swipe') ? 'swipe' : 'none';
      if (won === 'swipe') {
        const forward = this.direction === 'rtl' ? dx > 0 : dx < 0;
        if (forward) this.next('swipe');
        else this.previous('swipe');
      }
    } else if (dy >= this.dragThreshold) {
      won = this.closeOnSwipe && this.allows('close') ? 'close' : 'none';
      if (won === 'close') this.close('swipe');
    }
    this.send('gesture', { won, dx: Math.round(dx), dy: Math.round(dy) });
  }

  private glide(vx: number, vy: number): void {
    if (Math.hypot(vx, vy) < 0.5 || this.motion === 'reduce') return;
    this.panBy(vx, vy);
    this.later('glide', () => this.glide(vx * 0.85, vy * 0.85), 16);
  }

  private onDoubleClick(event: MouseEvent): void {
    if (this.doubleTap === 'none' || !this.canZoom) return;
    const box = this.stageBox;
    const x = box ? event.clientX - box.x - box.width / 2 : 0;
    const y = box ? event.clientY - box.y - box.height / 2 : 0;
    if (this.doubleTap === 'toggle' && this.view.zoom > 1) this.resetView();
    else this.zoomTo(this.view.zoom * 2, x, y);
  }

  private onWheel(event: WheelEvent): void {
    if (!this.wheelZoom || !this.canZoom) return;
    event.preventDefault();
    const box = this.stageBox;
    this.zoomTo(
      this.view.zoom * (event.deltaY < 0 ? 1.2 : 1 / 1.2),
      box ? event.clientX - box.x - box.width / 2 : 0,
      box ? event.clientY - box.y - box.height / 2 : 0,
    );
  }

  /** Reads the colour of an image pixel, in image coordinates. */
  pixelAt(x: number, y: number): string {
    const image = this.renderRoot.querySelector<HTMLImageElement>('img.media');
    if (!image) return '';
    const canvas = this.ownerDocument.createElement('canvas');
    canvas.width = canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return '';
    try {
      context.drawImage(image, x, y, 1, 1, 0, 0, 1, 1);
      const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
      return `x ${x}, y ${y}: R ${r} G ${g} B ${b}`;
    } catch {
      return `x ${x}, y ${y}`;
    }
  }

  private inspect(event: PointerEvent): void {
    const image = this.renderRoot.querySelector<HTMLImageElement>('img.media');
    if (!image?.naturalWidth) return;
    const box = image.getBoundingClientRect();
    const scale = Math.min(
      box.width / image.naturalWidth,
      box.height / image.naturalHeight,
    );
    const x = Math.floor(
      (event.clientX - box.x - (box.width - image.naturalWidth * scale) / 2) /
        scale,
    );
    const y = Math.floor(
      (event.clientY - box.y - (box.height - image.naturalHeight * scale) / 2) /
        scale,
    );
    if (x < 0 || y < 0 || x >= image.naturalWidth || y >= image.naturalHeight)
      return;
    this.pixel = this.pixelAt(x, y);
    this.requestUpdate();
  }

  private async onMediaError(index: number): Promise<void> {
    const item = this.slides[index];
    if (!item) return;
    if (this.refreshSource && !this.refreshed.has(index)) {
      this.refreshed.add(index);
      try {
        this.sources.set(index, await this.refreshSource(item));
        this.requestUpdate();
        return;
      } catch (error) {
        this.send('error', { message: String(error), index });
      }
    }
    this.failed.add(index);
    this.send('error', { message: 'load failed', index });
    this.requestUpdate();
  }

  private onMediaLoad(index: number): void {
    if (this.loaded.has(index)) return;
    this.loaded.add(index);
    this.send('load', { index });
    this.requestUpdate();
  }

  // ---- render --------------------------------------------------------------

  private thumb(item: WarLightboxItem): string {
    if (this.thumbSource) return safeUrl(this.thumbSource(item));
    const type = this.typeOf(item);
    return safeUrl(
      item.thumb ??
        item.poster ??
        item.cover ??
        (type === 'image' ? item.src : ''),
    );
  }

  private renderFallback(item: WarLightboxItem, index: number) {
    const url = this.source(index);
    return html`<div class="fallback" role="alert">
      <p>${this.fallback || this.text('lightboxFailed')}</p>
      <button type="button" @click=${() => this.retry()}>
        ${this.text('lightboxRetry')}
      </button>
      ${
        url && !url.startsWith('data:')
          ? html`<a class="button" href=${url} target="_blank" rel="noopener"
              >${item.title ?? this.text('lightboxOriginal')}</a
            >`
          : nothing
      }
    </div>`;
  }

  private renderMedia(item: WarLightboxItem, index: number): unknown {
    const type = this.typeOf(item);
    const template =
      this.templates?.[type] ?? (type === 'image' ? this.lazyTemplate : null);
    if (template) {
      try {
        return template(item, index);
      } catch (error) {
        this.fail(error);
        return nothing;
      }
    }
    if (this.failed.has(index)) return this.renderFallback(item, index);
    const src = this.source(index);
    const alt = item.alt ?? item.title ?? '';
    const crossorigin = this.crossOrigin || nothing;
    const error = () => void this.onMediaError(index);
    if (type === 'html')
      return html`<div class="html" part="media">
        ${
          item.html !== undefined
            ? unsafeHTML(sanitize(item.html, this.ownerDocument))
            : html`<slot name="slide"></slot>`
        }
      </div>`;
    if (type === 'map') {
      const lat = Number(item.lat);
      const lng = Number(item.lng);
      const box = [lng - 0.01, lat - 0.006, lng + 0.01, lat + 0.006].join();
      return this.mapLoaded
        ? html`<iframe
            part="media"
            title=${alt || `${lat}, ${lng}`}
            sandbox="allow-scripts allow-same-origin"
            referrerpolicy="no-referrer"
            src=${`https://www.openstreetmap.org/export/embed.html?bbox=${box}&marker=${lat},${lng}`}
          ></iframe>`
        : html`<div class="fallback">
            <p>📍 ${alt} (${lat}, ${lng})</p>
            <button
              type="button"
              @click=${() => {
                this.mapLoaded = true;
                this.requestUpdate();
              }}
            >
              ${this.text('lightboxLoadMap')}
            </button>
          </div>`;
    }
    if (type === 'document' && Array.isArray(item.pages)) {
      const pages = item.pages as readonly string[];
      return html`<div class="page" part="media">${pages[this.page - 1]}</div>`;
    }
    if (!src) return this.renderFallback(item, index);
    if (type === 'video')
      return html`<video
        class="media"
        part="media"
        controls
        playsinline
        ?autoplay=${this.autoplay && !this.playing}
        .muted=${this.autoplay}
        crossorigin=${crossorigin}
        poster=${safeUrl(item.poster) || nothing}
        src=${src}
        style=${
          this.lockPlayer && this.view.zoom > 1 ? 'pointer-events:none' : ''
        }
        @error=${error}
        @loadeddata=${() => this.onMediaLoad(index)}
      ></video>`;
    if (type === 'audio')
      return html`<div>
        ${
          item.cover
            ? html`<img src=${safeUrl(item.cover)} alt=${alt} width="200" />`
            : nothing
        }
        <audio
          class="media"
          part="media"
          controls
          src=${src}
          aria-label=${alt || nothing}
          @error=${error}
        ></audio>
      </div>`;
    if (type === 'iframe' || type === 'document')
      return html`<iframe
        part="media"
        title=${alt || this.name(index)}
        sandbox=${
          type === 'document'
            ? nothing
            : (item.sandbox ?? 'allow-scripts allow-popups')
        }
        style=${`--ratio:${item.aspectRatio ?? '16 / 9'}`}
        src=${type === 'document' ? `${src}#page=${this.page}` : src}
      ></iframe>`;
    if (type === 'panorama')
      return html`<div
        class="panorama"
        part="media"
        role="img"
        tabindex="0"
        aria-label=${alt}
        data-offset="0"
        style=${`background-image:url("${src}")`}
        @keydown=${(e: KeyboardEvent) => {
          const node = e.target as HTMLElement;
          const step = { '+': 25, '=': 25, '-': -25 }[e.key];
          if (step) {
            e.stopPropagation();
            const size = Number(node.dataset['zoom'] ?? 100) + step;
            node.dataset['zoom'] = String(Math.min(300, Math.max(100, size)));
            node.style.backgroundSize = `auto ${node.dataset['zoom']}%`;
            return;
          }
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.stopPropagation();
          const offset =
            Number(node.dataset['offset']) + (e.key === 'ArrowLeft' ? 40 : -40);
          node.dataset['offset'] = String(offset);
          node.style.backgroundPositionX = `${offset}px`;
        }}
      ></div>`;
    if (type === 'compare')
      return html`<div class="compare">
        <img class="media" src=${src} alt=${alt} />
        <img
          class="media"
          src=${safeUrl(item.before)}
          alt=""
          style=${`clip-path:inset(0 ${100 - this.reveal}% 0 0)`}
        />
        <input
          type="range"
          min="0"
          max="100"
          aria-label=${this.text('lightboxReveal')}
          .value=${String(this.reveal)}
          @input=${(e: Event) => {
            this.reveal = Number((e.target as HTMLInputElement).value);
            this.requestUpdate();
          }}
        />
      </div>`;
    const zoomSrc =
      this.view.zoom > 1.5 && item.zoomSrc ? safeUrl(item.zoomSrc) : '';
    const placeholder =
      item.placeholder && !this.loaded.has(index)
        ? `background:url("${safeUrl(item.placeholder)}") center/contain no-repeat`
        : '';
    return html`<img
      class="media"
      part="media"
      src=${zoomSrc || src}
      srcset=${!zoomSrc && item.srcset ? item.srcset : nothing}
      sizes=${item.srcset ? (item.sizes ?? '100vw') : nothing}
      alt=${alt}
      loading=${this.lazy ? 'lazy' : 'eager'}
      crossorigin=${crossorigin}
      draggable="false"
      style=${placeholder}
      @error=${error}
      @load=${() => this.onMediaLoad(index)}
    />`;
  }

  private renderSlide(index: number): TemplateResult {
    const item = this.slides[index]!;
    const view = this.view;
    const transform = `translate(${view.x}px, ${view.y}px) scale(${view.zoom * (view.flipX ? -1 : 1)}, ${view.zoom * (view.flipY ? -1 : 1)}) rotate(${view.rotation}deg)`;
    const animate = this.motion !== 'reduce' && !this.drag;
    return html`<div
      class="slide"
      data-transition=${this.transition}
      role="group"
      aria-roledescription="slide"
      aria-label=${`${this.name(index)}, ${index + 1}/${this.slides.length}`}
      aria-posinset=${index + 1}
      aria-setsize=${this.slides.length}
      style=${`--slide-from:${this.direction_ * 2}rem`}
    >
      <div
        class=${this.canZoom ? 'view zoomable' : 'view'}
        ?data-animate=${animate}
        style=${`transform:${transform}`}
      >
        ${this.renderMedia(item, index)}
        ${(item.hotspots ?? []).map(
          (spot) =>
            html`<button
              type="button"
              class="hotspot"
              part="hotspot"
              style=${`left:${spot.x}%;top:${spot.y}%`}
              aria-label=${spot.label}
              @click=${() => {
                this.popup = `${spot.label}: ${spot.text ?? ''}`;
                this.send('hotspot-click', { hotspot: spot, index });
                this.requestUpdate();
              }}
            >
              +
            </button>`,
        )}
      </div>
    </div>`;
  }

  private button(
    label: string,
    content: string,
    run: () => unknown,
    pressed?: boolean,
    className = '',
  ): TemplateResult {
    return html`<button
      type="button"
      class=${className || nothing}
      aria-label=${label}
      title=${label}
      aria-pressed=${pressed === undefined ? nothing : String(pressed)}
      @click=${() => void run()}
    >
      ${content}
    </button>`;
  }

  private tool(name: WarLightboxToolbarItem): unknown {
    const item = this.current;
    if (name === 'zoom')
      return this.canZoom
        ? [
            this.button(this.text('lightboxZoomOut'), '−', () =>
              this.zoomOut(),
            ),
            this.button(
              this.text('lightboxZoomReset'),
              new Intl.NumberFormat(this.language, {
                style: 'percent',
                numberingSystem: this.numberingSystem || undefined,
              }).format(this.view.zoom),
              () => this.resetView(),
            ),
            this.button(this.text('lightboxZoomIn'), '+', () => this.zoomIn()),
          ]
        : nothing;
    if (name === 'rotate')
      return [
        this.button(this.text('lightboxRotate'), '⟳', () => this.rotate()),
        this.button(this.text('lightboxFlip'), '⇋', () => this.flip()),
      ];
    if (name === 'fullscreen')
      return this.button(
        this.text('lightboxFullscreen'),
        '⛶',
        () => this.run('fullscreen', 'button'),
        this.expanded,
      );
    if (name === 'play')
      return this.button(
        this.text(this.playing ? 'lightboxPause' : 'lightboxPlay'),
        this.playing ? '⏸' : '▶',
        () => this.run('play', 'button'),
      );
    if (name === 'download') {
      const url = this.source(this.index);
      return url
        ? html`<a
            class="button"
            href=${url}
            download=${(item?.title ?? 'media').replace(/[^\w.-]+/g, '-')}
            aria-label=${this.text('lightboxDownload')}
            title=${this.text('lightboxDownload')}
            @click=${() => this.count('download')}
            >⭳</a
          >`
        : nothing;
    }
    if (name === 'original')
      return this.button(this.text('lightboxOriginal'), '↗', () =>
        this.openOriginal(),
      );
    if (name === 'share')
      return this.button(this.text('lightboxShare'), '⤴', () => this.share());
    if (name === 'copy')
      return this.button(this.text('lightboxCopy'), '🔗', () =>
        this.copyLink(),
      );
    if (name === 'print')
      return this.button(this.text('lightboxPrint'), '⎙', () => this.print());
    if (name === 'info')
      return this.button(
        this.text('lightboxInfo'),
        'ⓘ',
        () => this.toggleInfo(),
        this.showInfo ?? this.infoPanel,
      );
    if (name === 'help')
      return this.button(this.text('lightboxHelp'), '?', () => this.showHelp());
    if (name === 'overview')
      return this.button(this.text('lightboxOverview'), '▦', () =>
        this.showOverview(),
      );
    if (name === 'select')
      return this.button(
        this.text('lightboxSelect'),
        this.selection.includes(this.index) ? '★' : '☆',
        () => this.toggleSelected(),
        this.selection.includes(this.index),
      );
    return this.button(
      this.text('lightboxCompare'),
      '◫',
      () => {
        this.compare = !this.compare;
      },
      this.compare,
    );
  }

  private renderIndicator() {
    const total = this.slides.length;
    if (this.indicator === 'none' || !total) return nothing;
    if (this.indicator === 'bar')
      return html`<progress
        max=${total}
        .value=${this.index + 1}
        aria-label=${this.counterText}
      ></progress>`;
    if (this.indicator === 'dots') {
      // Long sets show a window of dots around the current one.
      const start = Math.max(0, Math.min(this.index - 4, total - 9));
      return html`<span>
        ${this.slides
          .slice(start, start + 9)
          .map(
            (_, i) =>
              html`<button
                type="button"
                class="dot"
                aria-label=${this.name(start + i)}
                aria-current=${String(start + i === this.index)}
                @click=${() => this.goTo(start + i, 'button')}
              ></button>`,
          )}
      </span>`;
    }
    return html`<span class="counter" part="counter"
      >${this.counterText}</span
    >`;
  }

  private renderThumbs(side: boolean): TemplateResult {
    const total = this.slides.length;
    // Large sets only render a window around the current slide.
    const start =
      total > 60 ? Math.max(0, Math.min(this.index - 25, total - 50)) : 0;
    const end = total > 60 ? start + 50 : total;
    const colors = this.palette ? colorScale(this.palette, 5) : [];
    const groups = [...new Set(this.items.map((i) => i.group ?? ''))];
    return html`<div class="thumbs" part="thumbnails" ?data-side=${side}>
      ${
        total > 60
          ? html`<small
              >${this.digits(start + 1)}–${this.digits(end)} /
              ${this.digits(total)}</small
            >`
          : nothing
      }
      ${this.slides.slice(start, end).map((item, i) => {
        const at = start + i;
        const src = this.thumb(item);
        const color = colors.length
          ? colors[groups.indexOf(item.group ?? '') % colors.length]
          : '';
        return html`<button
          type="button"
          aria-label=${this.name(at)}
          aria-current=${String(at === this.index)}
          style=${color ? `border:3px solid ${color}` : ''}
          @click=${() => {
            this.panel = null;
            this.goTo(at, 'thumbnail');
            this.requestUpdate();
          }}
        >
          ${
            src
              ? html`<img src=${src} alt="" loading="lazy" />`
              : this.typeOf(item)
          }
        </button>`;
      })}
    </div>`;
  }

  private renderInfo() {
    const item = this.current;
    if (!item || !(this.showInfo ?? this.infoPanel)) return nothing;
    let fields =
      this.infoFields ??
      Object.keys(item).filter((k) =>
        ['title', 'caption', 'date', 'size', 'author', 'price'].includes(k),
      );
    if (this.collator)
      fields = [...fields].sort((a, b) =>
        new Intl.Collator(this.language).compare(a, b),
      );
    return html`<dl class="panel" part="info">
      ${fields.map((field) => {
        let value = item[field];
        if (field === 'date' && typeof value === 'string')
          value = new Date(value);
        return value === undefined
          ? nothing
          : html`<dt>${field}</dt>
              <dd><bdi>${this.format(value)}</bdi></dd>`;
      })}
    </dl>`;
  }

  private renderStage(): unknown {
    if (this.thrown || this.error)
      return html`<div class="fallback" role="alert">
        ${this.error || this.thrown}
        <button type="button" @click=${() => this.retry()}>
          ${this.text('lightboxRetry')}
        </button>
      </div>`;
    if (this.loading)
      return html`<div role="status">${this.text('lightboxLoading')}</div>`;
    if (this.invalid)
      return html`<div class="fallback" role="alert">
        ${this.text('lightboxFailed')}
      </div>`;
    if (!this.current)
      return html`<div role="status">
        <slot name="empty"
          >${this.emptyContent || this.text('lightboxEmpty')}</slot
        >
      </div>`;
    if (this.compare) {
      const [a, b] = this.comparePair ?? [
        this.index,
        stepIndex(this.index, 1, this.slides.length, true),
      ];
      return html`<div class="pair">
        ${this.renderSlide(a!)}${this.renderSlide(b!)}
      </div>`;
    }
    return keyed(this.index, this.renderSlide(this.index));
  }

  private renderMinimap() {
    const item = this.current;
    if (!this.minimap || !item || this.view.zoom <= 1) return nothing;
    const box = this.stageBox;
    const size = 100 / this.view.zoom;
    const left =
      50 - size / 2 - (this.view.x / (box?.width || 1) / this.view.zoom) * 100;
    const top =
      50 - size / 2 - (this.view.y / (box?.height || 1) / this.view.zoom) * 100;
    return html`<div
      class="minimap"
      data-position=${this.minimapPosition}
      aria-hidden="true"
    >
      <img src=${this.source(this.index)} alt="" />
      <span
        style=${`left:${left}%;top:${top}%;width:${size}%;height:${size}%`}
      ></span>
    </div>`;
  }

  override render(): TemplateResult {
    const label = this.label || this.text('lightboxLabel');
    const item = this.current;
    const total = this.slides.length;
    const brand = this.brand
      ? WarLightbox.createTheme({ color: this.brand }).tokens
      : {};
    const prefersDark =
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-color-scheme: dark)',
      ).matches ?? false;
    const style = [
      ...Object.entries(brand).map(([k, v]) => `${k}:${v}`),
      `--war-lightbox-duration:${this.duration}ms`,
      `--war-lightbox-easing:${this.easing}`,
      `--war-lightbox-fit:${this.fit}`,
      this.backdrop ? `--war-lightbox-backdrop:${this.backdrop}` : '',
      this.backdropOpacity === null
        ? ''
        : `--war-lightbox-backdrop-opacity:${this.backdropOpacity}`,
      this.zIndex === null ? '' : `z-index:${this.zIndex}`,
      this.padding ? `--war-lightbox-padding:${this.padding}` : '',
      `--war-lightbox-ambient-blur:${this.ambientBlur}px`,
      this.thumbSize ? `--war-lightbox-thumb-size:${this.thumbSize}px` : '',
      this.watermarkOpacity === null
        ? ''
        : `--war-lightbox-watermark-opacity:${this.watermarkOpacity}`,
      this.fontScale ? `--war-lightbox-font-scale:${this.fontScale}` : '',
      this.lineHeight ? `--war-lightbox-line-height:${this.lineHeight}` : '',
      this.writingMode !== 'horizontal-tb'
        ? `--war-lightbox-writing-mode:${this.writingMode}`
        : '',
    ]
      .filter(Boolean)
      .join(';');
    const side = this.thumbPosition !== 'bottom';
    const thumbs =
      this.thumbnails && total > 1 ? this.renderThumbs(side) : nothing;
    const caption =
      item?.caption && this.captionPosition !== 'hidden'
        ? html`<div
            class="caption"
            part="caption"
            data-position=${this.captionPosition}
          >
            ${
              this.bidi === 'off'
                ? item.caption
                : html`<bdi>${item.caption}</bdi>`
            }
          </div>`
        : nothing;
    const changes = this.changeSummary ? this.describeChanges() : '';
    const pages = item?.pages;
    const pageCount = Array.isArray(pages)
      ? pages.length
      : typeof pages === 'number'
        ? pages
        : 0;
    const ambient = this.ambient && item ? this.thumb(item) : '';
    return html`<dialog
      part="dialog"
      aria-label=${this.getAttribute('aria-label') ?? label}
      aria-describedby="description"
      data-testid=${this.testid ?? nothing}
      data-theme=${resolveTheme(this, this.theme, prefersDark)}
      data-mode=${this.mode}
      data-transition=${this.zoomFromThumb ? 'zoom' : this.transition}
      data-size=${this.size}
      data-density=${this.density}
      data-touch=${this.touchTargets}
      data-motion=${this.motion}
      data-forced=${this.forcedColors}
      data-state=${this.view.zoom > 1 ? 'zoomed' : 'fit'}
      data-tier=${this.narrow && this.responsive ? 'compact' : 'full'}
      ?data-expanded=${this.expanded}
      ?data-autohide=${this.autoHide}
      ?data-printing=${this.printing}
      style=${style}
      @cancel=${(e: Event) => {
        e.preventDefault();
        if (this.closeOnEscape) this.close('keyboard');
      }}
      @keydown=${(e: KeyboardEvent) => this.onKeyDown(e)}
      @click=${(e: MouseEvent) => {
        const target = e.composedPath()[0] as Element;
        // A click on the dialog box itself is a click on the backdrop.
        if (target.tagName === 'DIALOG' && this.closeOnBackdrop)
          this.close('backdrop');
        else if (this.panel === 'menu') {
          this.panel = null;
          this.requestUpdate();
        }
      }}
    >
      ${
        this.nonce
          ? html`<style nonce=${this.nonce}>
              :host {
                --war-lightbox-nonce: 1;
              }
            </style>`
          : nothing
      }
      <div class="frame">
        ${
          ambient
            ? html`<div
                class="ambient"
                aria-hidden="true"
                style=${`background-image:url("${ambient}")`}
              ></div>`
            : nothing
        }
        <div class="bar" part="toolbar" role="toolbar" aria-label=${label}>
          ${this.renderIndicator()}
          <strong><bdi>${item?.title ?? ''}</bdi></strong>
          <span class="spacer"></span>
          <slot name="tooltip"></slot>
          ${
            this.toolbar
              ? (this.toolbarItems ?? DEFAULT_TOOLBAR).map((name) =>
                  this.tool(name),
                )
              : nothing
          }
          ${(this.actions ?? []).map(
            (action) =>
              html`<button
                type="button"
                @click=${() =>
                  this.send('action', {
                    id: action.id,
                    index: this.index,
                    item,
                  })}
              >
                ${action.label}
              </button>`,
          )}
          ${this.button(
            this.text('lightboxClose'),
            '✕',
            () => this.close('button'),
            undefined,
            'close',
          )}
        </div>
        <div class="main">
          ${side && this.thumbPosition === 'start' ? thumbs : nothing}
          <div
            class="stage"
            part="stage"
            @pointerdown=${(e: PointerEvent) => this.onPointerDown(e)}
            @pointermove=${(e: PointerEvent) => this.onPointerMove(e)}
            @pointerup=${(e: PointerEvent) => this.onPointerUp(e)}
            @pointercancel=${(e: PointerEvent) => {
              this.pointers.delete(e.pointerId);
              this.drag = null;
            }}
            @dblclick=${(e: MouseEvent) => this.onDoubleClick(e)}
            @wheel=${(e: WheelEvent) => this.onWheel(e)}
            @contextmenu=${(e: Event) => {
              if (!this.contextMenuItems) return;
              e.preventDefault();
              this.panel = 'menu';
              this.requestUpdate();
            }}
          >
            ${this.opened ? this.renderStage() : nothing}
            ${
              total > 1
                ? [
                    this.button(
                      this.text('lightboxPrevious'),
                      this.direction === 'rtl' ? '›' : '‹',
                      () => this.previous('button'),
                      undefined,
                      'nav previous',
                    ),
                    this.button(
                      this.text('lightboxNext'),
                      this.direction === 'rtl' ? '‹' : '›',
                      () => this.next('button'),
                      undefined,
                      'nav next',
                    ),
                  ]
                : nothing
            }
            ${
              this.selection.includes(this.index)
                ? html`<span class="mark" aria-hidden="true">★</span>`
                : nothing
            }
            ${
              this.watermark
                ? html`<span class="watermark" aria-hidden="true"
                    >${this.watermark}</span
                  >`
                : nothing
            }
            ${this.renderMinimap()}
            ${
              this.panel === 'overview'
                ? html`<div class="overview">${this.renderThumbs(false)}</div>`
                : nothing
            }
          </div>
          ${side && this.thumbPosition === 'end' ? thumbs : nothing}
          ${this.renderInfo()}
        </div>
        <div class="foot">
          ${
            pageCount > 1
              ? [
                  this.button(this.text('lightboxPrevious'), '↑', () => {
                    this.page = Math.max(1, this.page - 1);
                    this.requestUpdate();
                  }),
                  html`<span
                    >${this.text('lightboxPage', {
                      page: this.digits(this.page),
                      pages: this.digits(pageCount),
                    })}</span
                  >`,
                  this.button(this.text('lightboxNext'), '↓', () => {
                    this.page = Math.min(pageCount, this.page + 1);
                    this.requestUpdate();
                  }),
                ]
              : nothing
          }
          ${
            this.keyboardAlternatives && this.canZoom
              ? ['pan-left', 'pan-right', 'pan-up', 'pan-down'].map(
                  (action, i) =>
                    this.button(action, ['←', '→', '↑', '↓'][i]!, () =>
                      this.run(action, 'button'),
                    ),
                )
              : nothing
          }
          ${
            this.fetching
              ? html`<span role="status">${this.text('lightboxLoading')}</span>`
              : nothing
          }
          ${
            this.inspector && this.pixel
              ? html`<output>${this.pixel}</output>`
              : nothing
          }
          ${changes ? html`<span part="changes">${changes}</span>` : nothing}
          ${
            this.status
              ? html`<span role="status">${this.status}</span>`
              : nothing
          }
          ${caption} ${side ? nothing : thumbs}
          ${
            this.showKeymap
              ? html`<small>${this.text('lightboxKeys')}</small>`
              : nothing
          }
          <div
            id="description"
            class=${this.textAlternative === 'visible' ? '' : 'sr'}
            ?hidden=${this.textAlternative === 'hidden'}
          >
            ${this.describe()} ${this.getAttribute('aria-description') ?? ''}
          </div>
        </div>
        ${
          this.panel === 'help'
            ? html`<div class="help" role="note">
                <strong>${this.text('lightboxHelp')}</strong>
                <span>${this.text('lightboxKeys')}</span>
                ${Object.entries(this.keymap ?? {}).map(
                  ([key, action]) => html`<span>${key}: ${action}</span>`,
                )}
              </div>`
            : nothing
        }
        ${
          this.panel === 'menu'
            ? html`<div class="menu" role="menu">
                ${(this.contextMenuItems ?? []).map(
                  (entry) =>
                    html`<button
                      type="button"
                      role="menuitem"
                      @click=${() => {
                        this.send('action', {
                          id: entry.id,
                          index: this.index,
                          item,
                        });
                        this.panel = null;
                        this.requestUpdate();
                      }}
                    >
                      ${entry.label}
                    </button>`,
                )}
              </div>`
            : nothing
        }
        ${
          this.popup
            ? html`<div class="popup" role="status">${this.popup}</div>`
            : nothing
        }
        <div class="sheet" aria-hidden="true">
          ${
            this.printing
              ? (this.printLayout === 'sheet'
                  ? this.slides
                  : item
                    ? [item]
                    : []
                ).map(
                  (entry) =>
                    html`<figure>
                      <img src=${this.thumb(entry)} alt="" />
                      <figcaption>${entry.title ?? entry.alt}</figcaption>
                    </figure>`,
                )
              : nothing
          }
        </div>
        ${
          this.printing
            ? html`<button
                type="button"
                style="position:absolute;inset:auto auto 0.5rem 0.5rem;z-index:6"
                @click=${() => {
                  this.printing = false;
                  this.requestUpdate();
                }}
              >
                ${this.text('lightboxClose')} ⎙
              </button>`
            : nothing
        }
      </div>
    </dialog>`;
  }

  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector<HTMLElement>('.close')?.focus(options);
  }

  /** Loads the lazy image template the first time it is asked for. */
  async prepare(): Promise<void> {
    if (!this.loadFeature || this.lazyRequested) return;
    this.lazyRequested = true;
    try {
      this.lazyTemplate = await this.loadFeature();
      this.requestUpdate();
    } catch (error) {
      this.fail(error);
    }
  }
}

/** Keeps formatting markup and drops scripts, handlers and unsafe links. */
function sanitize(source: string, doc: Document): string {
  const template = doc.createElement('template');
  template.innerHTML = source;
  for (const node of template.content.querySelectorAll('*')) {
    if (
      /^(script|style|iframe|object|embed|link|meta|base|form)$/i.test(
        node.tagName,
      )
    ) {
      node.remove();
      continue;
    }
    for (const { name, value } of [...node.attributes])
      if (
        name.startsWith('on') ||
        name === 'srcdoc' ||
        (/^(href|src|action|formaction|xlink:href)$/.test(name) &&
          !safeUrl(value))
      )
        node.removeAttribute(name);
  }
  return template.innerHTML;
}

defineWarElement('lightbox', WarLightbox);
