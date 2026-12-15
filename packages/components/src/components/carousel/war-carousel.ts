import {
  html,
  nothing,
  svg,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { MessageValues } from '@warlockcode/warui-core';
import { defaultTrueConverter } from '../../base/converters.js';
import { carouselMediaCss, carouselStyles } from './carousel-styles.js';
import {
  cleanPerView,
  createCarouselController,
  easingFunction,
  localized,
  nearestSnap,
  parseSlideHash,
  resolveLayout,
  slideSize,
  snapIndexes,
  virtualWindow,
  type WarCarouselAlign,
  type WarCarouselBreakpoint,
  type WarCarouselCause,
  type WarCarouselController,
  type WarCarouselEffect,
  type WarCarouselItem,
  type WarCarouselLayout,
  type WarCarouselSlidesPerView,
  type WarCarouselSpring,
} from './carousel-model.js';
import { en as carouselMessages } from '@warlockcode/warui-core/i18n/messages/carousel';
import { registerMessages } from '../../base/messages.js';

registerMessages('carousel', 'en', carouselMessages);

export type WarCarouselOrientation = 'horizontal' | 'vertical';
export type WarCarouselPagination =
  | 'bullets'
  | 'pill'
  | 'bars'
  | 'lines'
  | 'numbers'
  | 'fraction'
  | 'progress'
  | 'story'
  | 'tabs'
  | 'none';
export type WarCarouselArrowPlacement =
  'overlay' | 'outside' | 'bottom' | 'pill';
export type WarCarouselArrowVariant = 'circle' | 'square' | 'plain' | 'scrim';
export type WarCarouselIndicator = 'none' | 'bar' | 'ring';
export type WarCarouselInactive = 'none' | 'dim' | 'blur' | 'scale';
export type WarCarouselCaptions = 'none' | 'overlay' | 'below' | 'drawer';

export interface WarCarouselState {
  index: number;
  count: number;
  page: number;
  pages: number;
  playing: boolean;
  moving: boolean;
  progress: number;
  canPrev: boolean;
  canNext: boolean;
}

export interface WarCarouselIssue {
  type: 'missing-alt' | 'missing-label' | 'fast-autoplay' | 'empty';
  index?: number;
  message: string;
}

export type WarCarouselRenderer = (
  item: WarCarouselItem,
  index: number,
) => TemplateResult | string | Node;

const INTERACTIVE = 'input,select,textarea,[contenteditable],video,audio';
const lightSheets = new WeakMap<Node, CSSStyleSheet>();

const lightCss = carouselMediaCss(
  '[data-war-carousel] > [data-war-slide]',
  (attribute) => `[data-war-carousel][${attribute}] > [data-war-slide]`,
);

const chevron = svg`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>`;

/**
 * @tag war-carousel
 *
 * Slides in a scrolling track, with arrows, pagination and autoplay.
 *
 * @fires war-slide-change - Another slide is active; `detail.cause` says why.
 * @fires war-scroll - The track moved; `detail.progress` is 0 to 1.
 * @fires war-slide-view - A slide was left; `detail.dwell` is the time it was active.
 * @fires war-autoplay-change - Autoplay started or paused.
 * @fires war-image-error - A picture failed and was replaced or marked.
 * @fires war-a11y-issue - Debug mode found an accessibility problem.
 * @csspart base
 * @csspart root
 * @csspart viewport
 * @csspart track
 * @csspart slide
 * @csspart arrow
 * @csspart arrow-prev
 * @csspart arrow-next
 * @csspart play
 * @csspart pagination
 * @csspart bullet
 * @csspart fraction
 * @csspart progress
 * @csspart caption
 * @csspart scrollbar
 * @slot - The slides.
 * @slot prev-icon - Icon of the previous button.
 * @slot next-icon - Icon of the next button.
 * @slot play-icon - Icon that starts autoplay.
 * @slot pause-icon - Icon that pauses autoplay.
 * @slot controls - Replaces the arrows and the play button.
 * @slot pagination - Replaces the pagination.
 * @slot caption - Replaces the caption of the active slide.
 * @slot empty - Content of the empty state.
 */
export class WarCarousel extends WarKitElement {
  static readonly suffix = 'carousel';

  static override styles = [WarKitElement.styles as never, carouselStyles];

  static override properties = {
    ...WarKitElement.properties,
    items: { type: Array },
    renderItem: { attribute: false },
    slidesPerView: {
      attribute: 'slides-per-view',
      converter: {
        fromAttribute: (value: string | null) =>
          value === 'auto' ? 'auto' : Number(value) || 1,
      },
    },
    gap: { type: Number },
    rows: { type: Number },
    gridFill: { attribute: 'grid-fill' },
    slidesPerGroup: { type: Number, attribute: 'slides-per-group' },
    orientation: { reflect: true },
    align: {},
    centerMode: { type: Boolean, attribute: 'center-mode' },
    breakpoints: { type: Object },
    autoHeight: { type: Boolean, attribute: 'auto-height' },
    edgeFade: { type: Boolean, attribute: 'edge-fade' },
    paddingStart: { type: Number, attribute: 'padding-start' },
    paddingEnd: { type: Number, attribute: 'padding-end' },
    containScroll: { attribute: 'contain-scroll' },
    activeIndex: { type: Number, attribute: 'active-index', reflect: true },
    loop: { type: Boolean },
    edgeResistance: { type: Number, attribute: 'edge-resistance' },
    effect: { reflect: true },
    kenBurns: { type: Boolean, attribute: 'ken-burns' },
    parallax: { type: Boolean },
    mousewheel: { type: Boolean },
    easing: { attribute: false },
    springConfig: { attribute: false },
    draggable: { converter: defaultTrueConverter },
    clickSlideToSelect: { type: Boolean, attribute: 'click-slide-to-select' },
    autoplay: { type: Boolean },
    autoplayDelay: { type: Number, attribute: 'autoplay-delay' },
    pauseOnHover: {
      attribute: 'pause-on-hover',
      converter: defaultTrueConverter,
    },
    autoplayIndicator: { attribute: 'autoplay-indicator' },
    arrows: { converter: defaultTrueConverter },
    arrowPlacement: { attribute: 'arrow-placement' },
    arrowVariant: { attribute: 'arrow-variant' },
    pagination: {},
    dynamicBullets: { type: Boolean, attribute: 'dynamic-bullets' },
    tabLabels: { type: Array, attribute: 'tab-labels' },
    syncWith: { attribute: 'sync-with' },
    showScrollbar: { type: Boolean, attribute: 'show-scrollbar' },
    draggableScrollbar: { type: Boolean, attribute: 'draggable-scrollbar' },
    hashNavigation: { type: Boolean, attribute: 'hash-navigation' },
    lazyLoadImages: { type: Boolean, attribute: 'lazy-load-images' },
    preloadAdjacent: { type: Number, attribute: 'preload-adjacent' },
    fallbackSrc: { attribute: 'fallback-src' },
    zoomable: { type: Boolean },
    enableLightbox: { type: Boolean, attribute: 'enable-lightbox' },
    lightboxMode: { attribute: 'lightbox-mode' },
    captions: { reflect: false },
    aspectRatio: { attribute: 'aspect-ratio' },
    hideOffscreenSlides: {
      attribute: 'hide-offscreen-slides',
      converter: defaultTrueConverter,
    },
    announceSlides: {
      attribute: 'announce-slides',
      converter: defaultTrueConverter,
    },
    keyboard: { converter: defaultTrueConverter },
    labelledby: {},
    describedby: {},
    skipHref: { attribute: 'skip-href' },
    debug: { type: Boolean },
    inactive: { reflect: true },
    virtualize: { type: Boolean },
    placeholder: { attribute: false },
  };

  declare items: WarCarouselItem[];
  declare renderItem: WarCarouselRenderer | null;
  declare slidesPerView: WarCarouselSlidesPerView;
  declare gap: number;
  declare rows: number;
  declare gridFill: 'row' | 'column';
  declare slidesPerGroup: number;
  declare orientation: WarCarouselOrientation;
  declare align: WarCarouselAlign;
  declare centerMode: boolean;
  declare breakpoints: Record<string, WarCarouselBreakpoint> | null;
  declare autoHeight: boolean;
  declare edgeFade: boolean;
  declare paddingStart: number;
  declare paddingEnd: number;
  declare containScroll: 'trimSnaps' | 'keepSnaps';
  declare activeIndex: number;
  declare loop: boolean;
  declare edgeResistance: number;
  declare effect: WarCarouselEffect;
  declare kenBurns: boolean;
  declare parallax: boolean;
  declare mousewheel: boolean;
  declare easing: string | readonly number[];
  declare springConfig: WarCarouselSpring | null;
  declare draggable: boolean;
  declare clickSlideToSelect: boolean;
  declare autoplay: boolean;
  declare autoplayDelay: number;
  declare pauseOnHover: boolean;
  declare autoplayIndicator: WarCarouselIndicator;
  declare arrows: boolean;
  declare arrowPlacement: WarCarouselArrowPlacement;
  declare arrowVariant: WarCarouselArrowVariant;
  declare pagination: WarCarouselPagination;
  declare dynamicBullets: boolean;
  declare tabLabels: string[];
  declare syncWith: string | HTMLElement | null;
  declare showScrollbar: boolean;
  declare draggableScrollbar: boolean;
  declare hashNavigation: boolean;
  declare lazyLoadImages: boolean;
  declare preloadAdjacent: number;
  declare fallbackSrc: string;
  declare zoomable: boolean;
  declare enableLightbox: boolean;
  declare lightboxMode: string;
  declare captions: WarCarouselCaptions;
  declare aspectRatio: string;
  declare hideOffscreenSlides: boolean;
  declare announceSlides: boolean;
  declare keyboard: boolean;
  declare labelledby: string;
  declare describedby: string;
  declare skipHref: string;
  declare debug: boolean;
  declare inactive: WarCarouselInactive;
  declare virtualize: boolean;
  declare placeholder: unknown;

  private userChoice: 'play' | 'pause' | null = null;
  private hovering = false;
  private focusedInside = false;
  private offscreen = false;
  private hiddenTab = false;
  private moving = false;
  private frame = 0;
  private lastCause: WarCarouselCause = 'api';
  private applied = -1;
  private viewSince = 0;
  private lastWheel = 0;
  private measured = '';
  private zoom = new Map<number, { x: number; y: number }>();
  private drag: {
    id: number;
    x: number;
    start: number;
    moved: boolean;
    samples: { t: number; p: number }[];
  } | null = null;
  private suppressClick = false;
  private synced: WarCarousel | null = null;
  private lightbox:
    (HTMLElement & { items: unknown[]; open(i: number): boolean }) | null =
    null;
  private debugged = false;
  private controller: WarCarouselController | null = null;
  private slideCount = 0;

  constructor() {
    super();
    this.items = [];
    this.renderItem = null;
    this.slidesPerView = 1;
    this.gap = 16;
    this.rows = 1;
    this.gridFill = 'column';
    this.slidesPerGroup = 1;
    this.orientation = 'horizontal';
    this.align = 'start';
    this.centerMode = false;
    this.breakpoints = null;
    this.autoHeight = false;
    this.edgeFade = false;
    this.paddingStart = 0;
    this.paddingEnd = 0;
    this.containScroll = 'trimSnaps';
    this.activeIndex = 0;
    this.loop = false;
    this.edgeResistance = 0;
    this.effect = 'slide';
    this.kenBurns = false;
    this.parallax = false;
    this.mousewheel = false;
    this.easing = 'native';
    this.springConfig = null;
    this.draggable = true;
    this.clickSlideToSelect = false;
    this.autoplay = false;
    this.autoplayDelay = 4000;
    this.pauseOnHover = true;
    this.autoplayIndicator = 'none';
    this.arrows = true;
    this.arrowPlacement = 'overlay';
    this.arrowVariant = 'circle';
    this.pagination = 'bullets';
    this.dynamicBullets = false;
    this.tabLabels = [];
    this.syncWith = null;
    this.showScrollbar = false;
    this.draggableScrollbar = false;
    this.hashNavigation = false;
    this.lazyLoadImages = false;
    this.preloadAdjacent = 1;
    this.fallbackSrc = '';
    this.zoomable = false;
    this.enableLightbox = false;
    this.lightboxMode = '';
    this.captions = 'none';
    this.aspectRatio = '';
    this.hideOffscreenSlides = true;
    this.announceSlides = true;
    this.keyboard = true;
    this.labelledby = '';
    this.describedby = '';
    this.skipHref = '';
    this.debug = false;
    this.inactive = 'none';
    this.virtualize = false;
    this.placeholder = null;
  }

  // ---------------------------------------------------------------- queries

  private get track(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('.track') ?? null;
  }

  private get vertical(): boolean {
    return this.orientation === 'vertical';
  }

  private get rtl(): boolean {
    return this.direction === 'rtl';
  }

  private get layered(): boolean {
    return this.effect === 'fade' || this.effect === 'cards-stack';
  }

  private get layout(): WarCarouselLayout {
    return resolveLayout(
      {
        slidesPerView: cleanPerView(this.slidesPerView),
        gap: Math.max(0, this.gap),
        rows: Math.max(1, Math.floor(this.rows) || 1),
        slidesPerGroup: Math.max(1, Math.floor(this.slidesPerGroup) || 1),
      },
      this.breakpoints,
      this.hostWidth || this.clientWidth,
    );
  }

  private get perView(): number {
    const view = this.layout.slidesPerView;
    return view === 'auto' ? 1 : view;
  }

  /** The slides as elements, whether slotted or drawn from `items`. */
  get slides(): HTMLElement[] {
    const own = this.items.length
      ? Array.from(
          this.renderRoot?.querySelectorAll<HTMLElement>('.slide') ?? [],
        )
      : Array.from(this.children).filter(
          (child): child is HTMLElement =>
            child instanceof HTMLElement && !child.hasAttribute('slot'),
        );
    return own;
  }

  /** Number of slides, also those not drawn by virtualization. */
  get slideTotal(): number {
    return this.items.length || this.slides.length;
  }

  /** The indexes the carousel can stop at. */
  getSnaps(): number[] {
    const layout = this.layout;
    const per = layout.slidesPerView === 'auto' ? 1 : layout.slidesPerView;
    return snapIndexes(
      this.slideTotal,
      this.centerMode ? 1 : per,
      layout.slidesPerGroup,
      this.centerMode ? 'keepSnaps' : this.containScroll,
    );
  }

  /** Whether autoplay is running right now. */
  get playing(): boolean {
    if (!this.autoplay || this.slideTotal < 2 || this.userChoice === 'pause')
      return false;
    if (this.reducedMotion && this.userChoice !== 'play') return false;
    return !(
      this.hovering ||
      this.focusedInside ||
      this.offscreen ||
      this.hiddenTab
    );
  }

  private get reducedMotion(): boolean {
    if (this.motion === 'reduce') return true;
    if (this.motion === 'full') return false;
    return Boolean(
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches,
    );
  }

  /** What the carousel is doing, for tests and debugging. */
  getState(): WarCarouselState {
    const snaps = this.getSnaps();
    const page = nearestSnap(snaps, this.activeIndex);
    const loop = this.loop;
    return {
      index: this.activeIndex,
      count: this.slideTotal,
      page,
      pages: snaps.length,
      playing: this.playing,
      moving: this.moving,
      progress: snaps.length > 1 ? page / (snaps.length - 1) : 0,
      canPrev: loop ? this.slideTotal > 1 : page > 0,
      canNext: loop ? this.slideTotal > 1 : page < snaps.length - 1,
    };
  }

  /** A controller with the same limits as this carousel, for other markup. */
  createController(): WarCarouselController {
    const layout = this.layout;
    return createCarouselController({
      count: this.slideTotal,
      slidesPerView: this.perView,
      slidesPerGroup: layout.slidesPerGroup,
      loop: this.loop,
      index: this.activeIndex,
      containScroll: this.containScroll,
    });
  }

  asText(): string[] {
    return this.slides.map((slide, i) => {
      const item = this.items[i];
      const text =
        (item && (localized(item.caption, this.language) || item.alt)) ||
        slide.querySelector('img')?.getAttribute('alt') ||
        slide.textContent?.trim() ||
        '';
      return `${this.text('carouselAnnounce', { index: i + 1, count: this.slideTotal })}: ${text}`;
    });
  }

  /** The text of a value that may hold one string per language. */
  resolveText(value: string | Record<string, string> | undefined): string {
    return localized(value, this.language);
  }

  /** Accessibility problems found in the slides, as data. */
  audit(): WarCarouselIssue[] {
    const issues: WarCarouselIssue[] = [];
    if (!this.slideTotal)
      issues.push({ type: 'empty', message: 'The carousel has no slides.' });
    if (!this.label && !this.labelledby)
      issues.push({
        type: 'missing-label',
        message: 'Set label or labelledby so the carousel has a name.',
      });
    this.slides.forEach((slide, index) => {
      for (const img of slide.querySelectorAll('img'))
        if (!img.hasAttribute('alt'))
          issues.push({
            type: 'missing-alt',
            index,
            message: `Slide ${index + 1} has a picture without alt text.`,
          });
    });
    if (this.autoplay && this.autoplayDelay < 5000)
      issues.push({
        type: 'fast-autoplay',
        message: 'Autoplay moves faster than every 5 seconds.',
      });
    return issues;
  }

  // -------------------------------------------------------------- lifecycle

  /** The own locale, else the global default, else the inherited one. */
  override get language(): string {
    return this.locale || WarUIConfig.get().locale || super.language;
  }

  override text(key: string, values: MessageValues = {}): string {
    const global = WarUIConfig.get().i18n?.[key];
    if (this.messages?.[key] !== undefined || global === undefined)
      return super.text(key, values);
    return Object.entries(values).reduce(
      (text, [name, value]) => text.split(`{${name}}`).join(String(value)),
      global,
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('data-war-carousel', '');
    this.viewSince = this.now();
    this.shareLightStyles();
    const configured = () => {
      const { locale } = WarUIConfig.get();
      if (locale) this.loadMessages(locale);
      this.requestUpdate();
    };
    this.disposables.add(WarUIConfig.subscribe(configured));
    configured();
    const doc = this.ownerDocument;
    const view = doc.defaultView;
    const visibility = () => {
      this.hiddenTab = doc.visibilityState === 'hidden';
      this.syncPlay();
    };
    doc.addEventListener('visibilitychange', visibility);
    const media = (event: Event) => this.onMedia(event);
    this.addEventListener('error', media, true);
    this.addEventListener('load', media, true);
    const hash = () => this.readHash();
    view?.addEventListener('hashchange', hash);
    let observer: IntersectionObserver | undefined;
    if (view?.IntersectionObserver) {
      observer = new view.IntersectionObserver((entries) => {
        const last = entries.at(-1);
        if (!last) return;
        const off = !last.isIntersecting;
        if (off !== this.offscreen) {
          this.offscreen = off;
          this.syncPlay();
          this.requestUpdate();
        }
      });
      observer.observe(this);
    }
    this.disposables.add(() => {
      doc.removeEventListener('visibilitychange', visibility);
      this.removeEventListener('error', media, true);
      this.removeEventListener('load', media, true);
      view?.removeEventListener('hashchange', hash);
      observer?.disconnect();
      cancelAnimationFrame(this.frame);
      this.finishView(this.activeIndex);
      this.synced = null;
    });
    this.readHash();
  }

  private now(): number {
    return this.clock ? this.clock() : Date.now();
  }

  private shareLightStyles(): void {
    const root = this.getRootNode();
    if (!('adoptedStyleSheets' in root) || lightSheets.has(root)) return;
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(lightCss);
      const target = root as Document | ShadowRoot;
      target.adoptedStyleSheets = [...target.adoptedStyleSheets, sheet];
      lightSheets.set(root, sheet);
    } catch {
      // The slides just keep their own styling.
    }
  }

  // ------------------------------------------------------------- navigation

  private clampIndex(index: number): number {
    const count = this.slideTotal;
    if (!count) return 0;
    const snaps = this.getSnaps();
    const wanted = Math.min(Math.max(0, Math.round(index)), count - 1);
    return snaps[nearestSnap(snaps, wanted)] ?? wanted;
  }

  /** Shows a slide. Returns false when nothing changed. */
  goTo(index: number, cause: WarCarouselCause = 'api'): boolean {
    if (!this.slideTotal) return false;
    const target = this.clampIndex(index);
    const changed = target !== this.activeIndex;
    if (changed) this.commit(target, cause);
    if (!this.virtualize) this.scrollToIndex(target, 'smooth');
    else
      void this.updateComplete.then(() =>
        this.scrollToIndex(target - this.virtualFrom, 'instant'),
      );
    return changed;
  }

  next(cause: WarCarouselCause = 'api'): boolean {
    const controller = this.createController();
    controller.goTo(this.activeIndex);
    const before = controller.state.index;
    controller.next();
    const to = controller.state.index;
    return to !== before ? this.goTo(to, cause) : false;
  }

  prev(cause: WarCarouselCause = 'api'): boolean {
    const controller = this.createController();
    controller.goTo(this.activeIndex);
    const before = controller.state.index;
    controller.prev();
    const to = controller.state.index;
    return to !== before ? this.goTo(to, cause) : false;
  }

  /** Starts or resumes autoplay. */
  play(): void {
    this.userChoice = 'play';
    if (!this.autoplay) this.autoplay = true;
    this.afterPlayChange();
  }

  /** Pauses autoplay until `play()` is called. */
  pause(): void {
    this.userChoice = 'pause';
    this.afterPlayChange();
  }

  private lastPlaying = false;

  private afterPlayChange(): void {
    this.syncPlay();
    this.requestUpdate();
  }

  private syncPlay(): void {
    const playing = this.playing;
    if (playing !== this.lastPlaying) {
      this.lastPlaying = playing;
      this.send('autoplay-change', { playing });
    }
    if (!playing) {
      this.cancelLater('autoplay');
      return;
    }
    const slide = this.slides[this.activeIndex];
    const own = Number(slide?.getAttribute('data-war-autoplay-delay'));
    const delay = Number.isFinite(own) && own > 0 ? own : this.autoplayDelay;
    this.setHostVar('--_ap-ms', `${delay}ms`);
    this.later(
      'autoplay',
      () => {
        if (!this.playing) return;
        if (!this.next('autoplay')) {
          if (this.loop || this.slideTotal > 1) this.goTo(0, 'autoplay');
        }
        this.syncPlay();
      },
      delay,
    );
  }

  private commit(index: number, cause: WarCarouselCause): void {
    const previous = this.activeIndex;
    this.pauseMedia(previous);
    this.finishView(previous);
    this.lastCause = cause;
    this.activeIndex = index;
    this.applied = index;
    const slide = this.slides[index];
    this.send('slide-change', {
      index,
      previous,
      count: this.slideTotal,
      cause,
      id: slide?.id || this.items[index]?.id || '',
    });
    this.count('navigate');
    this.remember(String(index + 1));
    if (this.announceSlides && cause !== 'autoplay' && !this.playing)
      this.speak(
        this.text('carouselAnnounce', {
          index: index + 1,
          count: this.slideTotal,
        }),
      );
    this.writeHash();
    this.syncOther(index, cause);
    this.viewSince = this.now();
    this.syncPlay();
  }

  /** Pauses video, audio and players left behind on a slide. */
  private pauseMedia(index: number): void {
    const slide = this.slides[index - (this.virtualize ? this.virtualFrom : 0)];
    for (const media of slide?.querySelectorAll<
      HTMLElement & { pause?: () => void }
    >('video, audio, war-video-player') ?? [])
      media.pause?.();
  }

  private finishView(index: number): void {
    if (!this.slideTotal || this.viewSince === 0) return;
    this.send('slide-view', {
      index,
      id: this.slides[index]?.id || this.items[index]?.id || '',
      dwell: Math.max(0, this.now() - this.viewSince),
    });
  }

  // -------------------------------------------------------------- measuring

  private setHostVar(name: string, value: string): void {
    if (this.style.getPropertyValue(name) !== value)
      this.style.setProperty(name, value);
  }

  private scrollPos(track: HTMLElement): number {
    return this.vertical
      ? track.scrollTop
      : this.rtl
        ? -track.scrollLeft
        : track.scrollLeft;
  }

  private maxScroll(track: HTMLElement): number {
    return this.vertical
      ? track.scrollHeight - track.clientHeight
      : track.scrollWidth - track.clientWidth;
  }

  private client(track: HTMLElement): number {
    return this.vertical ? track.clientHeight : track.clientWidth;
  }

  private padding(): { start: number; end: number } {
    if (this.centerMode) {
      const track = this.track;
      const edge = Number.parseFloat(this.style.getPropertyValue('--_pad-s'));
      return {
        start: Number.isFinite(edge) ? edge : 0,
        end: edge || 0,
        ...(track ? {} : {}),
      };
    }
    return { start: this.paddingStart, end: this.paddingEnd };
  }

  /** Scroll position that puts a slide in its snap place. */
  private targetFor(track: HTMLElement, slide: HTMLElement): number {
    const tr = track.getBoundingClientRect();
    const sr = slide.getBoundingClientRect();
    const start = this.vertical
      ? sr.top - tr.top
      : this.rtl
        ? tr.right - sr.right
        : sr.left - tr.left;
    const size = this.vertical ? sr.height : sr.width;
    const here = start + this.scrollPos(track);
    const view = this.client(track);
    const pad = this.padding();
    const align = this.centerMode ? 'center' : this.align;
    const wanted =
      align === 'center'
        ? here - (view - size) / 2
        : align === 'end'
          ? here + size - view + pad.end
          : here - pad.start;
    return Math.min(Math.max(0, wanted), Math.max(0, this.maxScroll(track)));
  }

  private scrollToIndex(index: number, behavior: 'smooth' | 'instant'): void {
    const track = this.track;
    const slide = this.slides[index];
    if (!track || !slide || this.layered) return;
    const target = this.targetFor(track, slide);
    this.scrollTrack(track, target, behavior);
  }

  private scrollTrack(
    track: HTMLElement,
    logical: number,
    behavior: 'smooth' | 'instant',
  ): void {
    const left = this.vertical ? 0 : this.rtl ? -logical : logical;
    const top = this.vertical ? logical : 0;
    const smooth = behavior === 'smooth' && !this.reducedMotion;
    this.aim = smooth ? logical : null;
    const ease = easingFunction(this.easing, this.springConfig);
    if (smooth && ease) {
      this.animateScroll(track, logical, ease);
      return;
    }
    this.moving = smooth;
    this.markMoving(track);
    track.scrollTo({ left, top, behavior: smooth ? 'smooth' : 'instant' });
    if (!smooth) this.moving = false;
    this.markMoving(track);
  }

  private markMoving(track: HTMLElement): void {
    if (this.moving) track.setAttribute('data-moving', '');
    else track.removeAttribute('data-moving');
    this.setAttribute('data-war-state', this.moving ? 'moving' : 'idle');
  }

  private animateScroll(
    track: HTMLElement,
    target: number,
    ease: (t: number) => number,
  ): void {
    cancelAnimationFrame(this.frame);
    const from = this.scrollPos(track);
    const started = performance.now();
    const duration = 500;
    this.moving = true;
    this.markMoving(track);
    const step = (time: number) => {
      const t = Math.min(1, (time - started) / duration);
      const value = from + (target - from) * ease(t);
      track.scrollTo({
        left: this.vertical ? 0 : this.rtl ? -value : value,
        top: this.vertical ? value : 0,
        behavior: 'instant',
      });
      if (t < 1) this.frame = requestAnimationFrame(step);
      else {
        this.moving = false;
        this.markMoving(track);
      }
    };
    this.frame = requestAnimationFrame(step);
  }

  private onScroll = (): void => {
    if (this.frame && this.moving) {
      // keep animating; detection happens when it settles
    }
    cancelAnimationFrame(this.scrollFrame);
    this.scrollFrame = requestAnimationFrame(() => this.afterScroll());
    this.later('settle', () => this.settle(), 140);
  };

  private scrollFrame = 0;

  private afterScroll(): void {
    const track = this.track;
    if (!track) return;
    this.updateDepth(track);
    const max = this.maxScroll(track);
    const pos = this.scrollPos(track);
    this.setHostVar(
      '--_fs',
      pos > 2 ? 'var(--war-carousel-fade, 3rem)' : '0px',
    );
    this.setHostVar(
      '--_fe',
      pos < max - 2 ? 'var(--war-carousel-fade, 3rem)' : '0px',
    );
    const progress = max > 0 ? Math.min(1, Math.max(0, pos / max)) : 0;
    this.setHostVar('--_progress', String(progress));
    this.send('scroll', { progress, position: pos, max });
    this.syncScrollbar(progress);
    if (!this.moving && !this.drag) this.adoptIndex(track);
    this.updateOffscreen();
  }

  private aim: number | null = null;

  /** `scrollend` also fires between the frames of an interrupted move. */
  private onScrollEnd(): void {
    const track = this.track;
    if (!track) return;
    if (this.aim !== null && Math.abs(this.scrollPos(track) - this.aim) > 2)
      return;
    this.settle();
  }

  private settle(): void {
    this.aim = null;
    const track = this.track;
    if (!track) return;
    this.moving = false;
    this.markMoving(track);
    this.adoptIndex(track);
    this.updateOffscreen();
    this.loadNear();
  }

  /** Takes the slide the track rests on as the active one. */
  private adoptIndex(track: HTMLElement): void {
    if (this.layered) return;
    const slides = this.slides;
    if (!slides.length) return;
    const pos = this.scrollPos(track);
    const keep = this.virtualize ? this.virtualFrom : 0;
    // Several slides can share the last position; keep the chosen one.
    const current = slides[this.activeIndex - keep];
    if (current && Math.abs(this.targetFor(track, current) - pos) < 1.5) return;
    let best = 0;
    let distance = Infinity;

    slides.forEach((slide, i) => {
      const d = Math.abs(this.targetFor(track, slide) - pos);
      if (d < distance - 0.5) {
        distance = d;
        best = i;
      }
    });
    const index = best + keep;
    const max = this.maxScroll(track);
    const target =
      pos >= max - 1 && !this.centerMode
        ? (this.getSnaps().at(-1) ?? index)
        : index;
    const clamped = this.clampIndex(pos >= max - 1 ? target : index);
    if (clamped !== this.activeIndex) this.commit(clamped, 'scroll');
  }

  private updateDepth(track: HTMLElement): void {
    const needs =
      this.effect === 'coverflow' ||
      this.effect === 'scale' ||
      this.inactive !== 'none' ||
      this.parallax;
    if (!needs) return;
    const tr = track.getBoundingClientRect();
    const horizontal = !this.vertical;
    const mid = horizontal ? tr.left + tr.width / 2 : tr.top + tr.height / 2;
    for (const slide of this.slides) {
      const sr = slide.getBoundingClientRect();
      const size = horizontal ? sr.width : sr.height;
      const center = horizontal
        ? sr.left + sr.width / 2
        : sr.top + sr.height / 2;
      const d = size ? (center - mid) / (size + this.layout.gap) : 0;
      slide.style.setProperty('--war-d', String(Math.round(d * 1000) / 1000));
    }
  }

  private updateOffscreen(): void {
    const track = this.track;
    if (!track) return;
    const tr = track.getBoundingClientRect();
    const slides = this.slides;
    slides.forEach((slide, i) => {
      let visible: boolean;
      if (this.layered) visible = i === this.activeIndex;
      else {
        const sr = slide.getBoundingClientRect();
        visible = this.vertical
          ? sr.bottom > tr.top + 1 && sr.top < tr.bottom - 1
          : sr.right > tr.left + 1 && sr.left < tr.right - 1;
        if (!sr.width && !sr.height) visible = true;
      }
      const hide = this.hideOffscreenSlides && !visible;
      if (hide !== slide.hasAttribute('inert'))
        slide.toggleAttribute('inert', hide);
      slide.setAttribute('aria-hidden', hide ? 'true' : 'false');
      slide.toggleAttribute('data-war-visible', visible);
    });
  }

  private syncScrollbar(progress: number): void {
    const input = this.renderRoot?.querySelector<HTMLInputElement>('.scrub');
    if (input && !input.matches(':active'))
      input.value = String(Math.round(progress * 1000));
  }

  // -------------------------------------------------------------- the media

  private loadNear(): void {
    if (!this.lazyLoadImages) return;
    const from = this.activeIndex - this.preloadAdjacent;
    const to =
      this.activeIndex + Math.ceil(this.perView) + this.preloadAdjacent;
    this.slides.forEach((slide, i) => {
      if (i < from || i >= to) return;
      for (const img of slide.querySelectorAll<HTMLImageElement>(
        'img[data-src]',
      )) {
        const src = img.getAttribute('data-src') ?? '';
        const srcset = img.getAttribute('data-srcset');
        if (srcset) img.setAttribute('srcset', srcset);
        img.setAttribute('src', src);
        img.removeAttribute('data-src');
        img.setAttribute('data-war-loading', '');
      }
    });
  }

  private onMedia(event: Event): void {
    const img = event.composedPath()[0];
    if (!(img instanceof HTMLImageElement)) return;
    if (event.type === 'load') {
      img.setAttribute('data-war-loaded', '');
      img.removeAttribute('data-war-loading');
      return;
    }
    if (img.hasAttribute('data-war-failed')) return;
    img.setAttribute('data-war-failed', '');
    const slide = img.closest('[data-war-slide], .slide');
    slide?.setAttribute('data-war-failed', '');
    if (this.fallbackSrc && img.getAttribute('src') !== this.fallbackSrc) {
      img.setAttribute(
        'alt',
        img.getAttribute('alt') || this.text('carouselBrokenImage'),
      );
      img.setAttribute('src', this.fallbackSrc);
    }
    this.send('image-error', {
      index: this.slides.indexOf(slide as HTMLElement),
      src: img.getAttribute('src') ?? '',
      fallback: Boolean(this.fallbackSrc),
    });
  }

  private async openLightbox(index: number): Promise<void> {
    await import('../lightbox/war-lightbox.js');
    const media = this.slides.map((slide, i) => {
      const img = slide.querySelector('img');
      return {
        src: img?.getAttribute('src') || img?.getAttribute('data-src') || '',
        alt: img?.getAttribute('alt') ?? '',
        title: img?.getAttribute('alt') ?? `${i + 1}`,
      };
    });
    if (!this.lightbox) {
      const box = this.ownerDocument.createElement(
        'war-lightbox',
      ) as never as WarCarousel['lightbox'] & HTMLElement;
      if (this.lightboxMode) box.setAttribute('mode', this.lightboxMode);
      box.addEventListener('war-change', (event) => {
        const detail = (event as CustomEvent<{ index: number }>).detail;
        this.goTo(detail.index, 'click');
      });
      this.renderRoot.append(box);
      this.lightbox = box;
    }
    this.lightbox.items = media;
    this.lightbox.open(index);
  }

  private readHash(): void {
    if (!this.hashNavigation) return;
    const index = parseSlideHash(
      this.ownerDocument.defaultView?.location.hash ?? '',
      this.id || 'slide',
    );
    if (
      index !== null &&
      index >= 0 &&
      index < this.slideTotal &&
      index !== this.activeIndex
    )
      this.goTo(index, 'hash');
  }

  private writeHash(): void {
    if (!this.hashNavigation) return;
    const view = this.ownerDocument.defaultView;
    if (!view) return;
    view.history.replaceState(
      null,
      '',
      `#${this.id || 'slide'}-${this.activeIndex + 1}`,
    );
  }

  // ----------------------------------------------------------------- syncing

  private syncOther(index: number, cause: WarCarouselCause): void {
    if (cause === 'sync') return;
    this.synced?.goTo(index, 'sync');
  }

  private resolveSync(): void {
    let other: WarCarousel | null = null;
    if (typeof this.syncWith === 'string' && this.syncWith)
      other = (this.getRootNode() as Document).querySelector<WarCarousel>(
        this.syncWith,
      );
    else if (this.syncWith instanceof WarCarousel) other = this.syncWith;
    if (other === this.synced) return;
    this.synced = other;
    if (!other) return;
    const follow = (event: Event) => {
      if (event.target !== other) return;
      const detail = (event as CustomEvent<{ index: number; cause: string }>)
        .detail;
      if (detail.cause !== 'sync') this.goTo(detail.index, 'sync');
    };
    other.addEventListener('war-slide-change', follow);
    this.disposables.add(() =>
      other.removeEventListener('war-slide-change', follow),
    );
    if (other.activeIndex !== this.activeIndex)
      this.goTo(other.activeIndex, 'sync');
  }

  // ---------------------------------------------------------------- handlers

  private owns(event: Event): boolean {
    const owner = event
      .composedPath()
      .find((node) => node instanceof WarCarousel);
    return owner === this;
  }

  private onKeydown = (event: KeyboardEvent): void => {
    if (!this.keyboard || !this.owns(event) || event.defaultPrevented) return;
    const target = event.target as Element | null;
    if (target?.matches?.(INTERACTIVE)) return;
    const rtl = this.rtl && !this.vertical;
    const forward = this.vertical
      ? 'ArrowDown'
      : rtl
        ? 'ArrowLeft'
        : 'ArrowRight';
    const backward = this.vertical
      ? 'ArrowUp'
      : rtl
        ? 'ArrowRight'
        : 'ArrowLeft';
    const page = Math.max(1, Math.floor(this.perView));
    let handled = true;
    switch (event.key) {
      case forward:
        this.next('keyboard');
        break;
      case backward:
        this.prev('keyboard');
        break;
      case 'Home':
        this.goTo(0, 'keyboard');
        break;
      case 'End':
        this.goTo(this.slideTotal - 1, 'keyboard');
        break;
      case 'PageDown':
        this.goTo(this.activeIndex + page, 'keyboard');
        break;
      case 'PageUp':
        this.goTo(this.activeIndex - page, 'keyboard');
        break;
      default:
        handled = false;
    }
    if (handled) event.preventDefault();
  };

  private onFocusIn = (event: FocusEvent): void => {
    this.focusedInside = true;
    if (!this.owns(event)) return;
    const slide = this.slides.find((candidate) =>
      candidate.contains(event.target as Node),
    );
    if (!slide) return;
    const index =
      this.slides.indexOf(slide) + (this.virtualize ? this.virtualFrom : 0);
    if (index !== this.activeIndex) {
      this.goTo(index, 'focus');
    }
    this.syncPlay();
  };

  private onFocusOut = (event: FocusEvent): void => {
    if (
      !this.contains(event.relatedTarget as Node) &&
      !this.renderRoot.contains(event.relatedTarget as Node)
    ) {
      this.focusedInside = false;
      this.syncPlay();
    }
  };

  private onEnter = (): void => {
    if (!this.pauseOnHover) return;
    this.hovering = true;
    this.syncPlay();
  };

  private onLeave = (): void => {
    this.hovering = false;
    this.syncPlay();
  };

  private onWheel = (event: WheelEvent): void => {
    if (!this.mousewheel || !this.owns(event)) return;
    const delta = this.vertical
      ? event.deltaY
      : Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? event.deltaX
        : event.shiftKey
          ? event.deltaY
          : 0;
    if (Math.abs(delta) < 4) return;
    const now = this.now();
    event.preventDefault();
    if (now - this.lastWheel < 350) return;
    this.lastWheel = now;
    const forward = this.rtl && !this.vertical ? delta < 0 : delta > 0;
    if (forward) this.next('wheel');
    else this.prev('wheel');
  };

  private onPointerDown = (event: PointerEvent): void => {
    const track = this.track;
    if (!track || !this.owns(event)) return;
    this.suppressClick = false;
    this.aim = null;
    if (this.zoomable) this.trackPinch(event);
    if (!this.draggable || event.button !== 0) return;
    if (event.pointerType === 'touch' && !this.layered) return;
    if ((event.target as Element).closest?.(INTERACTIVE)) return;
    if (this.zoom.size > 1) return;
    this.drag = {
      id: event.pointerId,
      x: this.vertical ? event.clientY : event.clientX,
      start: this.layered ? 0 : this.scrollPos(track),
      moved: false,
      samples: [
        {
          t: event.timeStamp,
          p: this.vertical ? event.clientY : event.clientX,
        },
      ],
    };
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (this.zoom.has(event.pointerId) && this.zoom.size === 2) {
      this.pinch(event);
      return;
    }
    const drag = this.drag;
    const track = this.track;
    if (!drag || !track || drag.id !== event.pointerId) return;
    const p = this.vertical ? event.clientY : event.clientX;
    const dx = p - drag.x;
    if (!drag.moved && Math.abs(dx) < 5) return;
    if (!drag.moved) {
      drag.moved = true;
      track.setPointerCapture?.(event.pointerId);
      track.setAttribute('data-dragging', '');
      this.cancelLater('autoplay');
    }
    drag.samples.push({ t: event.timeStamp, p });
    if (drag.samples.length > 6) drag.samples.shift();
    if (this.layered) return;
    const sign = this.vertical || !this.rtl ? 1 : -1;
    const wanted = drag.start - dx * sign;
    const max = this.maxScroll(track);
    const clamped = Math.min(Math.max(0, wanted), Math.max(0, max));
    this.scrollTrack(track, clamped, 'instant');
    const over = wanted - clamped;
    if (this.edgeResistance > 0)
      this.setHostVar('--_over', `${-over * this.edgeResistance * sign}px`);
  };

  private onPointerUp = (event: PointerEvent): void => {
    this.zoom.delete(event.pointerId);
    const drag = this.drag;
    const track = this.track;
    if (!drag || !track || drag.id !== event.pointerId) return;
    this.drag = null;
    track.removeAttribute('data-dragging');
    track.releasePointerCapture?.(event.pointerId);
    this.setHostVar('--_over', '0px');
    if (!drag.moved) return;
    this.suppressClick = true;
    const first = drag.samples[0];
    const last = drag.samples.at(-1)!;
    const elapsed = Math.max(1, last.t - (first?.t ?? last.t));
    const velocity =
      ((last.p - (first?.p ?? last.p)) / elapsed) *
      (this.vertical || !this.rtl ? -1 : 1);
    const projected = this.scrollPos(track) + velocity * 180;
    if (this.layered) {
      const moved = last.p - drag.x;
      if (Math.abs(moved) > 40) {
        const forward = this.rtl && !this.vertical ? moved > 0 : moved < 0;
        if (forward) this.next('drag');
        else this.prev('drag');
      }
      return;
    }
    let best = this.activeIndex;
    let distance = Infinity;
    for (const index of this.getSnaps()) {
      const slide =
        this.slides[index - (this.virtualize ? this.virtualFrom : 0)];
      if (!slide) continue;
      const d = Math.abs(this.targetFor(track, slide) - projected);
      if (d < distance) {
        distance = d;
        best = index;
      }
    }
    this.goTo(best, 'drag');
    if (best === this.activeIndex) this.scrollToIndex(best, 'smooth');
  };

  private onClick = (event: MouseEvent): void => {
    if (this.suppressClick) {
      event.preventDefault();
      event.stopPropagation();
      this.suppressClick = false;
      return;
    }
    if (!this.owns(event)) return;
    const slide = this.slides.find((candidate) =>
      candidate.contains(event.target as Node),
    );
    if (!slide) return;
    const index =
      this.slides.indexOf(slide) + (this.virtualize ? this.virtualFrom : 0);
    if (this.enableLightbox && (event.target as Element).closest?.('img')) {
      void this.openLightbox(index);
      return;
    }
    if (this.clickSlideToSelect && index !== this.activeIndex) {
      this.goTo(this.centerMode || this.perView === 1 ? index : index, 'click');
    }
  };

  private onDblClick = (event: MouseEvent): void => {
    if (!this.zoomable || !this.owns(event)) return;
    const slide = (event.target as Element).closest<HTMLElement>(
      '[data-war-slide], .slide',
    );
    if (!slide) return;
    this.setZoom(slide, slide.hasAttribute('data-war-zoomed') ? 1 : 2.5, event);
  };

  private setZoom(
    slide: HTMLElement,
    scale: number,
    point?: { clientX: number; clientY: number },
  ): void {
    const rect = slide.getBoundingClientRect();
    if (point && rect.width) {
      slide.style.setProperty(
        '--war-zoom-x',
        `${((point.clientX - rect.left) / rect.width) * 100}%`,
      );
      slide.style.setProperty(
        '--war-zoom-y',
        `${((point.clientY - rect.top) / rect.height) * 100}%`,
      );
    }
    const clamped = Math.min(4, Math.max(1, scale));
    slide.style.setProperty('--war-zoom', String(clamped));
    slide.toggleAttribute('data-war-zoomed', clamped > 1);
    this.send('zoom', { index: this.slides.indexOf(slide), scale: clamped });
  }

  private pinchStart = 0;

  private trackPinch(event: PointerEvent): void {
    this.zoom.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.zoom.size === 2) this.pinchStart = this.pinchDistance();
  }

  private pinchDistance(): number {
    const [a, b] = [...this.zoom.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }

  private pinch(event: PointerEvent): void {
    this.zoom.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const slide =
      this.slides[this.activeIndex - (this.virtualize ? this.virtualFrom : 0)];
    if (!slide || !this.pinchStart) return;
    const current = Number(slide.style.getPropertyValue('--war-zoom')) || 1;
    const next = current * (this.pinchDistance() / this.pinchStart);
    this.pinchStart = this.pinchDistance();
    this.setZoom(slide, next);
  }

  // ------------------------------------------------------------------ render

  private virtualFrom = 0;
  private virtualTo = 0;

  protected override willUpdate(changed: PropertyValues = new Map()): void {
    super.willUpdate();
    if (this.virtualize && this.items.length) {
      const range = virtualWindow(
        this.items.length,
        this.activeIndex,
        this.perView,
        3,
      );
      this.virtualFrom = range.from;
      this.virtualTo = range.to;
    } else {
      this.virtualFrom = 0;
      this.virtualTo = this.items.length;
    }
    if (
      changed.has('activeIndex') &&
      this.activeIndex !== this.applied &&
      this.applied !== -1
    )
      this.pendingApply = true;
  }

  private pendingApply = false;

  private arrow(dir: 'prev' | 'next'): TemplateResult {
    const state = this.getState();
    const disabled = dir === 'prev' ? !state.canPrev : !state.canNext;
    return html`<button
      type="button"
      class="arrow"
      part="arrow arrow-${dir}"
      data-dir=${dir}
      aria-label=${this.text(dir === 'prev' ? 'carouselPrev' : 'carouselNext')}
      aria-disabled=${disabled ? 'true' : 'false'}
      ?disabled=${disabled}
      @click=${() => (dir === 'prev' ? this.prev('button') : this.next('button'))}
    >
      <slot name="${dir}-icon">${chevron}</slot>
    </button>`;
  }

  private playButton(): TemplateResult | typeof nothing {
    if (!this.autoplay) return nothing;
    const playing = this.playing;
    const running =
      this.userChoice !== 'pause' &&
      !(this.reducedMotion && this.userChoice !== 'play');
    return html`<button
      type="button"
      class="play"
      part="play"
      aria-label=${this.text(running ? 'carouselPause' : 'carouselPlay')}
      aria-pressed=${running ? 'true' : 'false'}
      data-playing=${playing ? 'true' : 'false'}
      @click=${() => (running ? this.pause() : this.play())}
    >
      <slot name=${running ? 'pause-icon' : 'play-icon'}
        >${running ? '⏸' : '▶'}</slot
      >
    </button>`;
  }

  private pagesView(): TemplateResult | typeof nothing {
    const kind = this.pagination;
    if (kind === 'none' || this.slideTotal < 2) return nothing;
    const snaps = this.getSnaps();
    const page = nearestSnap(snaps, this.activeIndex);
    const label = (n: number) =>
      this.text('carouselGoTo', { index: this.format(n) });
    if (kind === 'fraction')
      return html`<span class="fraction" part="fraction" aria-hidden="true"
        >${this.format(page + 1)} / ${this.format(snaps.length)}</span
      >`;
    if (kind === 'progress')
      return html`<div
        class="meter"
        part="progress"
        role="progressbar"
        aria-label=${this.text('carouselProgress')}
        aria-valuemin="0"
        aria-valuemax=${snaps.length}
        aria-valuenow=${page + 1}
      >
        <span></span>
      </div>`;
    if (kind === 'story')
      return html`<div
        class="story"
        part="pagination"
        role="group"
        aria-label=${this.text('carouselPages')}
      >
        ${snaps.map(
          (index, i) =>
            html`<button
              type="button"
              part="bullet"
              aria-label=${label(i + 1)}
              aria-current=${i === page ? 'true' : 'false'}
              data-state=${i < page ? 'done' : i === page ? 'active' : 'todo'}
              @click=${() => this.goTo(index, 'pagination')}
            >
              <span
                >${i === page ? keyed(`${this.activeIndex}-${this.userChoice}`, html`<i></i>`) : html`<i></i>`}</span
              >
            </button>`,
        )}
      </div>`;
    if (kind === 'tabs')
      return html`<div
        class="pages"
        part="pagination"
        role="tablist"
        aria-label=${this.text('carouselPages')}
      >
        ${snaps.map(
          (index, i) =>
            html`<button
              type="button"
              role="tab"
              class="tab"
              part="bullet"
              aria-selected=${i === page ? 'true' : 'false'}
              tabindex=${i === page ? '0' : '-1'}
              @keydown=${(event: KeyboardEvent) => this.tabKey(event, i, snaps)}
              @click=${() => this.goTo(index, 'pagination')}
            >
              ${this.tabLabels[i] ?? this.format(i + 1)}
            </button>`,
        )}
      </div>`;
    const windowed = this.dynamicBullets;
    return html`<div
      class="pages"
      part="pagination"
      role="group"
      aria-label=${this.text('carouselPages')}
      data-style=${kind}
      ?data-dynamic=${windowed}
    >
      ${snaps.map((index, i) => {
        const far = Math.abs(i - page);
        if (windowed && far > 4) return nothing;
        return html`<button
          type="button"
          class=${kind === 'numbers' ? 'num' : 'dot'}
          part="bullet"
          aria-label=${label(i + 1)}
          aria-current=${i === page ? 'true' : 'false'}
          data-far=${windowed && far > 2 ? String(far - 2) : '0'}
          @click=${() => this.goTo(index, 'pagination')}
        >
          ${kind === 'numbers' ? this.format(i + 1) : nothing}
        </button>`;
      })}
    </div>`;
  }

  private tabKey(event: KeyboardEvent, i: number, snaps: number[]): void {
    const rtl = this.rtl ? -1 : 1;
    let to = i;
    if (event.key === 'ArrowRight') to = i + rtl;
    else if (event.key === 'ArrowLeft') to = i - rtl;
    else if (event.key === 'Home') to = 0;
    else if (event.key === 'End') to = snaps.length - 1;
    else return;
    event.preventDefault();
    event.stopPropagation();
    to = Math.min(Math.max(0, to), snaps.length - 1);
    this.goTo(snaps[to]!, 'pagination');
    void this.updateComplete.then(() =>
      this.renderRoot.querySelectorAll<HTMLElement>('[role=tab]')[to]?.focus(),
    );
  }

  private indicator(): TemplateResult | typeof nothing {
    if (
      this.autoplayIndicator === 'none' ||
      !this.autoplay ||
      this.pagination === 'story'
    )
      return nothing;
    const key = `${this.activeIndex}-${this.userChoice}`;
    if (this.autoplayIndicator === 'ring')
      return html`${keyed(
        key,
        html`<svg
          class="ring"
          part="progress"
          viewBox="0 0 36 36"
          role="presentation"
        >
          <circle cx="18" cy="18" r="15.9" pathLength="100"></circle>
          <circle cx="18" cy="18" r="15.9" pathLength="100"></circle>
        </svg>`,
      )}`;
    return html`<div class="ap" part="progress" aria-hidden="true">
      ${keyed(key, html`<i></i>`)}
    </div>`;
  }

  private slideBody(
    item: WarCarouselItem,
    index: number,
  ): TemplateResult | string | Node {
    if (this.renderItem) return this.renderItem(item, index);
    const caption = localized(item.caption, this.language);
    if (item.src) {
      const lazy = this.lazyLoadImages;
      return html`<figure>
        <img
          src=${lazy ? nothing : item.src}
          data-src=${lazy ? item.src : nothing}
          alt=${item.alt ?? ''}
        />
        ${caption ? html`<figcaption>${this.isolate(caption)}</figcaption>` : nothing}
      </figure>`;
    }
    return html`${this.isolate(caption || String(item.alt ?? ''))}`;
  }

  private slotted(): TemplateResult {
    return html`<slot @slotchange=${this.onSlotChange}></slot>`;
  }

  private onSlotChange = (): void => {
    this.requestUpdate();
  };

  /**
   * Geometry the first paint needs before anything is measured, so server HTML
   * and the first client frame have the final slide columns and ratio (no layout
   * shift). Measured values on the host take over as soon as they exist.
   */
  private firstPaintVars(): Record<string, string> {
    const per = this.perView;
    const gap = this.layout.gap;
    const vars: Record<string, string> = {};
    if (this.layout.slidesPerView !== 'auto')
      vars['--_slide-initial'] = `calc((100% - ${gap * (per - 1)}px) / ${per})`;
    if (this.aspectRatio && this.aspectRatio !== 'auto')
      vars['--_ratio-initial'] = this.aspectRatio;
    return vars;
  }

  private renderSlides(): TemplateResult {
    if (!this.items.length) return this.slotted();
    const from = this.virtualFrom;
    const to = this.virtualTo;
    const total = this.items.length;
    const slide =
      Number.parseFloat(this.style?.getPropertyValue('--_slide')) || 0;
    const step = slide + this.layout.gap;
    const spacer = (count: number) =>
      this.virtualize && count > 0 && step
        ? html`<div
            class="spacer"
            aria-hidden="true"
            style=${styleMap({
              flex: `0 0 ${count * step - this.layout.gap}px`,
            })}
          ></div>`
        : nothing;
    return html`${spacer(from)}${repeat(
      this.items.slice(from, to),
      (item, i) => item.id ?? from + i,
      (item, i) => {
        const index = from + i;
        return html`<div
          class="slide"
          part="slide"
          data-war-slide=${index}
          data-text=${item.src ? nothing : ''}
          role="group"
          aria-roledescription=${this.text('carouselSlide')}
          aria-label=${this.text('carouselSlideOf', { index: this.format(index + 1), count: this.format(total) })}
        >
          ${this.slideBody(item, index)}
        </div>`;
      },
    )}${spacer(total - to)}`;
  }

  protected override render(): TemplateResult {
    const count = this.slideTotal;
    const empty =
      !this.loading && !this.error && count === 0 && !this.slides.length;
    const status = this.error
      ? this.renderStatus(false)
      : empty
        ? this.renderStatus(true)
        : null;
    const labelFrom = (id: string) =>
      id
        ? ((this.getRootNode() as Document)
            .getElementById?.(id)
            ?.textContent?.trim() ?? '')
        : '';
    const name =
      this.label || labelFrom(this.labelledby) || this.text('carouselLabel');
    const detail = labelFrom(this.describedby);
    const placement = this.arrowPlacement;
    const showArrows = this.arrows && count > 1;
    const bottomArrows =
      showArrows && (placement === 'bottom' || placement === 'pill');
    const vertical = this.vertical;
    const layout = this.layout;
    const caption = this.captionOf(this.activeIndex);
    const body = html`<section
        class="root"
        part="root"
        role="region"
        aria-roledescription=${this.text('carouselLabel').toLowerCase()}
        aria-label=${name}
        aria-description=${detail || nothing}
        data-arrows=${placement}
        data-variant=${this.arrowVariant}
        @keydown=${this.onKeydown}
        @focusin=${this.onFocusIn}
        @focusout=${this.onFocusOut}
        @pointerenter=${this.onEnter}
        @pointerleave=${this.onLeave}
        @pointerdown=${this.onPointerDown}
        @pointermove=${this.onPointerMove}
        @pointerup=${this.onPointerUp}
        @pointercancel=${this.onPointerUp}
        @click=${this.onClick}
        @dblclick=${this.onDblClick}
        @wheel=${this.onWheel}
      >
        ${
          this.skipHref
            ? html`<a class="skip" href=${this.skipHref}
                >${this.text('carouselSkip')}</a
              >`
            : nothing
        }
        ${
          status ??
          html`<div class="stage" ?data-vertical=${vertical}>
              ${showArrows && placement === 'outside' ? this.arrow('prev') : nothing}
              ${showArrows && placement === 'overlay' ? this.arrow('prev') : nothing}
              <div
                class="viewport"
                part="viewport"
                ?data-fade=${this.edgeFade}
                ?data-vertical=${vertical}
              >
                ${
                  this.loading
                    ? html`<div
                        class="skeleton"
                        part="loading"
                        role="status"
                        aria-label=${this.text('kitLoading')}
                      >
                        ${Array.from({ length: Math.ceil(this.perView) }, () => html`<span></span>`)}
                      </div>`
                    : html`<div
                        class="track"
                        part="track"
                        tabindex="0"
                        @scroll=${this.onScroll}
                        @scrollend=${() => this.onScrollEnd()}
                        ?data-vertical=${vertical}
                        ?data-auto=${this.autoHeight}
                        ?data-layered=${this.layered}
                        ?data-rows=${layout.rows > 1}
                        ?data-drag=${this.draggable && !this.layered}
                        data-fill=${this.gridFill}
                        aria-label=${name}
                        style=${styleMap(this.firstPaintVars())}
                      >
                        ${this.renderSlides()}
                      </div>`
                }
              </div>
              ${showArrows && placement === 'overlay' ? this.arrow('next') : nothing}
              ${showArrows && placement === 'outside' ? this.arrow('next') : nothing}
            </div>
            <slot name="controls"></slot>
            <div class="bar" part="bar">
              ${bottomArrows && placement === 'bottom' ? this.arrow('prev') : nothing}
              ${
                bottomArrows && placement === 'pill'
                  ? html`<span class="pill-group"
                      >${this.arrow('prev')}${this.playButton()}${this.arrow('next')}</span
                    >`
                  : nothing
              }
              <slot name="pagination">${this.pagesView()}</slot>
              ${this.indicator()}
              ${placement === 'pill' && bottomArrows ? nothing : this.playButton()}
              ${bottomArrows && placement === 'bottom' ? this.arrow('next') : nothing}
            </div>
            ${
              this.showScrollbar && count > 1
                ? html`<input
                    class="scrub"
                    part="scrollbar"
                    type="range"
                    min="0"
                    max="1000"
                    aria-label=${this.text('carouselScrubber')}
                    ?disabled=${!this.draggableScrollbar}
                    @input=${this.onScrub}
                  />`
                : nothing
            }
            ${
              this.captions === 'drawer'
                ? html`<div class="caption" part="caption" aria-live="off">
                    <slot name="caption"
                      >${caption ? this.isolate(caption) : nothing}</slot
                    >
                  </div>`
                : nothing
            }`
        }
      </section>
      ${this.renderExtras()}`;
    return this.kit(body);
  }

  private onScrub = (event: Event): void => {
    const track = this.track;
    if (!track || !this.draggableScrollbar) return;
    const value = Number((event.target as HTMLInputElement).value) / 1000;
    const snaps = this.getSnaps();
    const index = snaps[Math.round(value * (snaps.length - 1))] ?? 0;
    this.goTo(index, 'scrollbar');
  };

  private captionOf(index: number): string {
    const item = this.items[index];
    if (item) return localized(item.caption, this.language);
    const slide = this.slides[index - (this.virtualize ? this.virtualFrom : 0)];
    return (slide?.getAttribute('data-caption') ?? '').trim();
  }

  // ----------------------------------------------------------------- updates

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    const track = this.track;
    this.decorate();
    this.measure();
    this.resolveSync();
    this.setAttribute('data-war-index', String(this.activeIndex));
    this.setAttribute('data-war-count', String(this.slideTotal));
    this.toggleAttribute('data-war-kenburns', this.kenBurns);
    this.toggleAttribute(
      'data-war-ratio',
      Boolean(this.aspectRatio) && this.aspectRatio !== 'auto',
    );
    this.setAttribute('data-war-captions', this.captions);
    this.toggleAttribute('data-war-playing', this.playing);
    if (!this.moving)
      this.setAttribute('data-war-state', this.playing ? 'playing' : 'idle');
    if (
      track &&
      (changed.has('items') || this.slideTotal !== this.slideCount)
    ) {
      this.slideCount = this.slideTotal;
      if (this.activeIndex >= this.slideTotal && this.slideTotal)
        this.activeIndex = this.slideTotal - 1;
    }
    if (
      track &&
      (this.pendingApply ||
        changed.has('activeIndex') ||
        this.applied === -1) &&
      this.slideTotal
    ) {
      const first = this.applied === -1;
      const target = this.clampIndex(this.activeIndex);
      if (target !== this.activeIndex) this.activeIndex = target;
      if (first || this.activeIndex !== this.applied) {
        this.applied = this.activeIndex;
        const slide =
          this.slides[
            this.activeIndex - (this.virtualize ? this.virtualFrom : 0)
          ];
        if (slide) {
          this.scrollToIndex(
            this.activeIndex - (this.virtualize ? this.virtualFrom : 0),
            first ? 'instant' : 'smooth',
          );
        }
        if (!first) this.commit(this.activeIndex, 'api');
      }
      this.pendingApply = false;
    }
    if (track) {
      this.updateDepth(track);
      this.updateOffscreen();
    }
    this.loadNear();
    this.syncPlay();
    if (this.debug && !this.debugged && this.slideTotal) {
      this.debugged = true;
      for (const issue of this.audit()) {
        this.send('a11y-issue', issue);
        console.warn(`war-carousel: ${issue.message}`);
      }
    }
  }

  /** Marks slides and sizes the track from what was measured. */
  private measure(): void {
    const viewport = this.renderRoot?.querySelector<HTMLElement>('.viewport');
    const track = this.track;
    if (!viewport || !track) return;
    const layout = this.layout;
    const vertical = this.vertical;
    const view = vertical ? track.clientHeight : viewport.clientWidth;
    const auto = layout.slidesPerView === 'auto';
    const per = this.perView;
    const gap = layout.gap;
    const padS = this.centerMode ? 0 : this.paddingStart;
    const padE = this.centerMode ? 0 : this.paddingEnd;
    const size = auto ? 0 : slideSize(view - padS - padE, per, gap);
    const pad = this.centerMode && !auto ? Math.max(0, (view - size) / 2) : 0;
    const values: Record<string, string> = {
      '--_gap': `${gap}px`,
      '--_slide': auto ? 'auto' : size > 0 ? `${size}px` : `${100 / per}%`,
      '--_pad-s': `${this.centerMode ? pad : padS}px`,
      '--_pad-e': `${this.centerMode ? pad : padE}px`,
      '--_rows': String(layout.rows),
      '--_cols': String(Math.ceil(this.slideTotal / layout.rows)),
      '--_snap': this.centerMode ? 'center' : this.align,
      '--_ratio':
        this.aspectRatio && this.aspectRatio !== 'auto'
          ? this.aspectRatio
          : 'auto',
      '--_ap-state': this.playing ? 'running' : 'paused',
    };
    const key = JSON.stringify(values);
    if (key !== this.measured) {
      this.measured = key;
      for (const [name, value] of Object.entries(values))
        this.setHostVar(name, value);
    }
    if (this.autoHeight && !vertical) {
      const slide =
        this.slides[
          this.activeIndex - (this.virtualize ? this.virtualFrom : 0)
        ];
      const height = slide?.offsetHeight ?? 0;
      this.setHostVar('--_h', height ? `${height}px` : 'auto');
    } else this.setHostVar('--_h', 'auto');
  }

  private decorate(): void {
    const slides = this.slides;
    const total = this.slideTotal;
    const keep = this.virtualize ? this.virtualFrom : 0;
    slides.forEach((slide, i) => {
      const index = i + keep;
      slide.setAttribute('data-war-slide', String(index));
      if (!this.items.length) {
        slide.setAttribute('role', slide.getAttribute('role') ?? 'group');
        slide.setAttribute('aria-roledescription', this.text('carouselSlide'));
        // A label written by the author is kept.
        if (
          !slide.hasAttribute('aria-labelledby') &&
          (slide.hasAttribute('data-war-labelled') ||
            !slide.hasAttribute('aria-label'))
        ) {
          slide.setAttribute('data-war-labelled', '');
          slide.setAttribute(
            'aria-label',
            this.text('carouselSlideOf', {
              index: this.format(index + 1),
              count: this.format(total),
            }),
          );
        }
      }
      slide.toggleAttribute('data-war-active', index === this.activeIndex);
      slide.toggleAttribute('data-war-before', index < this.activeIndex);
      slide.toggleAttribute('data-war-zoomable', this.zoomable);
      slide.style.setProperty('--war-o', String(index - this.activeIndex));
      if (this.layered) {
        const nearer = Math.abs(index - this.activeIndex);
        slide.style.setProperty('--war-d', String(nearer));
      }
      for (const node of slide.querySelectorAll<HTMLElement>(
        '[data-war-parallax]',
      )) {
        const factor = Number(node.getAttribute('data-war-parallax')) || 0.5;
        node.style.setProperty('--war-pf', String(factor));
      }
      const img = slide.querySelector<HTMLImageElement>(
        'img[data-placeholder]',
      );
      if (img && !slide.hasAttribute('data-war-lqip')) {
        slide.setAttribute('data-war-lqip', '');
        slide.style.setProperty(
          '--war-lqip',
          `url("${img.getAttribute('data-placeholder')}")`,
        );
      }
    });
  }
}

defineWarElement('carousel', WarCarousel);

declare global {
  interface HTMLElementTagNameMap {
    'war-carousel': WarCarousel;
  }
}
