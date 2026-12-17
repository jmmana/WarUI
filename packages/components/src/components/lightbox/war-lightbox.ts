import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import type { MessageValues } from '@warlockcode/warui-core';
import { createTheme, exportTokens, type BrandInput, type BrandTheme } from '@warlockcode/warui-themes';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { lockScroll } from '../../controllers/overlay/scroll-lock.js';
import { buildThemeFallbackStyles } from '../../base/theme-scope.js';
import { initialView, type WarLightboxAdapter, type WarLightboxItem, type WarLightboxType, type WarLightboxTypeRule, type WarLightboxView } from './lightbox-model.js';
import { en as lightboxEnglish } from '@warlockcode/warui-core/i18n/messages/lightbox';
import { registerMessages } from '../../base/messages.js';
import { lightboxCoreStyles } from './lightbox-core-styles.js';
import { defineFeatures } from '../../base/features.js';
import type { WarLightboxCause, WarLightboxAction, WarLightboxToolbarItem, WarLightboxTemplate, WarLightboxLoader, WarLightboxPalette, WarLightboxNumberFormat, WarLightboxDateFormat, WarLightboxState } from './lightbox-types.js';
import { catalog, sizeTargets, stack } from './lightbox-constants.js';

import { getLightboxHost } from './lightbox-host.js';
import { LIGHTBOX_PROPERTIES } from './lightbox-properties.js';
import { language, text, format, digits, name, counterText, describe, describeChanges, speak, say } from './lightbox-locale.js';
import { dialog, open, close, getUrl, writeHistory, clearHash, openFromUrl, enterFullscreen, exitFullscreen, focus, prepare } from './lightbox-dialog.js';
import { slides, current, typeOf, goTo, next, previous, updateItem, appendItems, setGroup, fetchMore, reload, source, preloadNeighbours, preloaded, play, pause, toggleSelected, fromLinks, onMediaError, onMediaLoad } from './lightbox-navigation.js';
import { zoomLevel, stageBox, setView, canZoom, zoomTo, zoomIn, zoomOut, panBy, rotate, flip, resetView, pixelAt, inspect } from './lightbox-viewport.js';
import { copyLink, share, openOriginal, print, exportSet, showHelp, showOverview, toggleInfo } from './lightbox-sharing.js';
import { now, send, count, getStats, fail, later, getState, setState, savePreferences, restorePreferences, resetPreferences, model, setModel, diagnostics, retry, onTrigger, destroy, willUpdate, updated } from './lightbox-state.js';
import { run, spread, onPointerDown, allows, onPointerMove, onPointerUp, glide, onDoubleClick, onWheel } from './lightbox-gestures.js';
import { thumb, renderFallback, renderMedia, renderSlide } from './lightbox-render-slide.js';
import { button, tool, renderIndicator, renderStage } from './lightbox-render-chrome.js';
import { render } from './lightbox-render.js';

export type { WarLightboxCause, WarLightboxChangeDetail, WarLightboxAction, WarLightboxToolbarItem, WarLightboxTemplate, WarLightboxLoader, WarLightboxPalette, WarLightboxNumberFormat, WarLightboxDateFormat, WarLightboxState } from './lightbox-types.js';

registerMessages('lightbox', 'en', lightboxEnglish);

let sizeObserver: ResizeObserver | undefined;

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
    lightboxCoreStyles,
  ];

  /** Loaded when one of their properties is set; `lightbox/full` loads all. */
  static override features = defineFeatures({
    thumbnails: {
      props: {
        thumbnails: false,
        thumbPosition: 'bottom',
        thumbSize: null,
        palette: '',
      },
      load: () => import('./features/thumbnails.js'),
    },
    infoPanel: {
      props: {
        infoPanel: false,
        infoFields: null,
        collator: false,
        pseudoLocale: false,
      },
      load: () => import('./features/info-panel.js'),
    },
    minimap: {
      props: {
        minimap: false,
        minimapPosition: 'bottom-start',
        watermark: '',
        watermarkOpacity: null,
        ambient: false,
        ambientBlur: 40,
      },
      load: () => import('./features/minimap.js'),
    },
    overlays: {
      props: {
        contextMenuItems: null,
        printLayout: 'slide',
        showKeymap: false,
        keyboardAlternatives: false,
        inspector: false,
        changeSummary: false,
        actions: null,
        toolbarItems: null,
        indicator: 'number',
        compare: false,
        comparePair: null,
        density: 'comfortable',
        size: 'md',
        touchTargets: 'auto',
      },
      load: () => import('./features/overlays.js'),
    },
  });

  static override properties = LIGHTBOX_PROPERTIES;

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

  /** Items of the current set (`group` filters by `item.group`). */
  get slides(): readonly WarLightboxItem[] { return slides(getLightboxHost(this)); }

  get current(): WarLightboxItem | undefined { return current(getLightboxHost(this)); }

  get zoomLevel(): number { return zoomLevel(getLightboxHost(this)); }

  /** The type the element detects for `item`, using its `typeRules`. Read-only. */
  typeOf(item: WarLightboxItem): WarLightboxType { return typeOf(getLightboxHost(this), item); }

  private get language(): string { return language(getLightboxHost(this)); }

  private text(key: string, values: MessageValues = {}): string { return text(getLightboxHost(this), key, values); }

  /** Formats numbers and dates the way the information panel shows them. */
  format(value: unknown): string { return format(getLightboxHost(this), value); }

  private digits(count: number): string { return digits(getLightboxHost(this), count); }

  private name(index = this.index): string { return name(getLightboxHost(this), index); }

  private get counterText(): string { return counterText(getLightboxHost(this)); }

  /** The current slide as text. */
  describe(): string { return describe(getLightboxHost(this)); }

  /** Where the viewer has moved since it opened. */
  describeChanges(): string { return describeChanges(getLightboxHost(this)); }

  private now(): number { return now(getLightboxHost(this)); }

  private send(name: string, detail: unknown, cancelable = false): boolean { return send(getLightboxHost(this), name, detail, cancelable); }

  private count(action: string): void { count(getLightboxHost(this), action); }

  /** Local usage counts; nothing leaves the page. */
  getStats(): Record<string, number> { return getStats(getLightboxHost(this)); }

  private fail(error: unknown): void { fail(getLightboxHost(this), error); }

  private speak(message: string, level: 'minimal' | 'normal' | 'verbose' = 'normal',): void { speak(getLightboxHost(this), message, level); }

  private later(key: string, run: () => void, ms: number): void { later(getLightboxHost(this), key, run, ms); }

  private say(message: string): void { say(getLightboxHost(this), message); }

  private get dialog(): HTMLDialogElement | null { return dialog(getLightboxHost(this)); }

  /** Opens at a slide; `origin` is the thumbnail to grow from. */
  open(index = this.index, cause: WarLightboxCause = 'api', origin?: Element,): boolean { return open(getLightboxHost(this), index, cause, origin); }

  close(cause: WarLightboxCause = 'api'): boolean { return close(getLightboxHost(this), cause); }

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
  getUrl(): string { return getUrl(getLightboxHost(this)); }

  private writeHistory(): void { writeHistory(getLightboxHost(this)); }

  private clearHash(): void { clearHash(getLightboxHost(this)); }

  /** Opens the slide named by the address, if any. */
  openFromUrl(url?: string): boolean { return openFromUrl(getLightboxHost(this), url); }

  async enterFullscreen(): Promise<void> { return enterFullscreen(getLightboxHost(this)); }

  async exitFullscreen(): Promise<void> { return exitFullscreen(getLightboxHost(this)); }

  goTo(index: number, cause: WarLightboxCause = 'api'): boolean { return goTo(getLightboxHost(this), index, cause); }

  next(cause: WarLightboxCause = 'api'): boolean { return next(getLightboxHost(this), cause); }

  previous(cause: WarLightboxCause = 'api'): boolean { return previous(getLightboxHost(this), cause); }

  /** Changes one item in place. */
  updateItem(index: number, changes: WarLightboxItem): void { updateItem(getLightboxHost(this), index, changes); }

  appendItems(items: readonly WarLightboxItem[]): void { appendItems(getLightboxHost(this), items); }

  /** Opens another set. */
  setGroup(group: string): void { setGroup(getLightboxHost(this), group); }

  private async fetchMore(): Promise<void> { return fetchMore(getLightboxHost(this)); }

  /** Reloads the set from `loadMore` for the current filter. */
  async reload(): Promise<void> { return reload(getLightboxHost(this)); }

  private source(index: number): string { return source(getLightboxHost(this), index); }

  private preloadNeighbours(): void { preloadNeighbours(getLightboxHost(this)); }

  /** Addresses currently held ready. */
  get preloaded(): string[] { return preloaded(getLightboxHost(this)); }

  play(): void { play(getLightboxHost(this)); }

  pause(): void { pause(getLightboxHost(this)); }

  toggleSelected(index = this.index): void { toggleSelected(getLightboxHost(this), index); }

  private get stageBox(): DOMRect | undefined { return stageBox(getLightboxHost(this)); }

  private setView(view: WarLightboxView): void { setView(getLightboxHost(this), view); }

  private get canZoom(): boolean { return canZoom(getLightboxHost(this)); }

  zoomTo(zoom: number, x = 0, y = 0): void { zoomTo(getLightboxHost(this), zoom, x, y); }

  zoomIn(): void { zoomIn(getLightboxHost(this)); }

  zoomOut(): void { zoomOut(getLightboxHost(this)); }

  panBy(x: number, y: number): void { panBy(getLightboxHost(this), x, y); }

  rotate(degrees = 90): void { rotate(getLightboxHost(this), degrees); }

  flip(axis: 'x' | 'y' = 'x'): void { flip(getLightboxHost(this), axis); }

  resetView(): void { resetView(getLightboxHost(this)); }

  async copyLink(): Promise<boolean> { return copyLink(getLightboxHost(this)); }

  async share(): Promise<boolean> { return share(getLightboxHost(this)); }

  openOriginal(): string { return openOriginal(getLightboxHost(this)); }

  /** Prints the current slide, or every item with `print-layout="sheet"`. */
  print(): void { print(getLightboxHost(this)); }

  /** A printable contact sheet of the set as HTML text. */
  exportSet(): string { return exportSet(getLightboxHost(this)); }

  showHelp(): void { showHelp(getLightboxHost(this)); }

  showOverview(): void { showOverview(getLightboxHost(this)); }

  toggleInfo(): void { toggleInfo(getLightboxHost(this)); }

  getState(): WarLightboxState { return getState(getLightboxHost(this)); }

  setState(state: Partial<WarLightboxState>): void { setState(getLightboxHost(this), state); }

  private savePreferences(): void { savePreferences(getLightboxHost(this)); }

  private restorePreferences(): void { restorePreferences(getLightboxHost(this)); }

  resetPreferences(): void { resetPreferences(getLightboxHost(this)); }

  /** The items through `adapter.fromModel`, or the plain array. */
  get model(): unknown { return model(getLightboxHost(this)); }

  set model(source: unknown) { setModel(getLightboxHost(this), source); }

  /** Items made from links (`<a href>`) under `root`. */
  fromLinks(root: ParentNode = this, selector = this.selector || 'a[href]') { return fromLinks(getLightboxHost(this), root, selector); }

  diagnostics(): { renders: number; lastRenderMs: number; timers: number; cached: number; thumbs: number; items: number; } { return diagnostics(getLightboxHost(this)); }

  /** Clears an error state and loads the failed slide again. */
  retry(): void { retry(getLightboxHost(this)); }

  private readonly onTrigger = (event: Event): void => onTrigger(getLightboxHost(this), event);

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
  destroy(): void { destroy(getLightboxHost(this)); }

  protected override willUpdate(changed: PropertyValues<this>): void { willUpdate(getLightboxHost(this), changed); }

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

  protected override updated(changed: PropertyValues<this>): void { updated(getLightboxHost(this), changed); }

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

  private run(action: string, cause: WarLightboxCause): void { run(getLightboxHost(this), action, cause); }

  private spread(): number { return spread(getLightboxHost(this)); }

  private onPointerDown(event: PointerEvent): void { onPointerDown(getLightboxHost(this), event); }

  private allows(gesture: 'swipe' | 'pan' | 'close'): boolean { return allows(getLightboxHost(this), gesture); }

  private onPointerMove(event: PointerEvent): void { onPointerMove(getLightboxHost(this), event); }

  private onPointerUp(event: PointerEvent): void { onPointerUp(getLightboxHost(this), event); }

  private glide(vx: number, vy: number): void { glide(getLightboxHost(this), vx, vy); }

  private onDoubleClick(event: MouseEvent): void { onDoubleClick(getLightboxHost(this), event); }

  private onWheel(event: WheelEvent): void { onWheel(getLightboxHost(this), event); }

  /** Reads the colour of an image pixel, in image coordinates. */
  pixelAt(x: number, y: number): string { return pixelAt(getLightboxHost(this), x, y); }

  private inspect(event: PointerEvent): void { inspect(getLightboxHost(this), event); }

  private async onMediaError(index: number): Promise<void> { return onMediaError(getLightboxHost(this), index); }

  private onMediaLoad(index: number): void { onMediaLoad(getLightboxHost(this), index); }

  private thumb(item: WarLightboxItem): string { return thumb(getLightboxHost(this), item); }

  private renderFallback(item: WarLightboxItem, index: number) { return renderFallback(getLightboxHost(this), item, index); }

  private renderMedia(item: WarLightboxItem, index: number): unknown { return renderMedia(getLightboxHost(this), item, index); }

  private renderSlide(index: number): TemplateResult { return renderSlide(getLightboxHost(this), index); }

  private button(label: string, content: string, run: () => unknown, pressed?: boolean, className = '',): TemplateResult { return button(getLightboxHost(this), label, content, run, pressed, className); }

  private tool(name: WarLightboxToolbarItem): unknown { return tool(getLightboxHost(this), name); }

  private renderIndicator() { return renderIndicator(getLightboxHost(this)); }

  private renderStage(): unknown { return renderStage(getLightboxHost(this)); }

  override render(): TemplateResult { return render(getLightboxHost(this)); }

  override focus(options?: FocusOptions): void { focus(getLightboxHost(this), options); }

  /** Loads the lazy image template the first time it is asked for. */
  async prepare(): Promise<void> { return prepare(getLightboxHost(this)); }
}

defineWarElement('lightbox', WarLightbox);
