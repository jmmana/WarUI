import { nothing, type PropertyValues, type TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { MessageValues } from '@warlockcode/warui-core';
import { defaultTrueConverter } from '../../base/converters.js';
import { carouselStyles } from './carousel-styles.js';
import { virtualWindow, type WarCarouselAlign, type WarCarouselBreakpoint, type WarCarouselCause, type WarCarouselController, type WarCarouselEffect, type WarCarouselItem, type WarCarouselLayout, type WarCarouselSlidesPerView, type WarCarouselSpring } from './carousel-model.js';
import { en as carouselMessages } from '@warlockcode/warui-core/i18n/messages/carousel';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarCarouselOrientation, WarCarouselPagination, WarCarouselArrowPlacement, WarCarouselArrowVariant, WarCarouselIndicator, WarCarouselInactive, WarCarouselCaptions, WarCarouselState, WarCarouselIssue, WarCarouselRenderer } from './carousel-types.js';

import { getCarouselHost } from './carousel-host.js';
import { track, vertical, rtl, layered, layout, perView, slides, slideTotal, getSnaps, playing, reducedMotion, getState, createController, asText, resolveText, audit, now, shareLightStyles } from './carousel-state.js';
import { onScroll, onKeydown, onFocusIn, onFocusOut, onEnter, onLeave, onWheel, onPointerDown, onPointerMove, onPointerUp, onClick, onDblClick, onSlotChange, onScrub } from './carousel-events.js';
import { clampIndex, goTo, next, prev, play, pause, afterPlayChange, syncPlay, commit, pauseMedia, finishView } from './carousel-playback.js';
import { setHostVar, scrollPos, maxScroll, client, padding, targetFor, scrollToIndex, scrollTrack, markMoving, animateScroll, afterScroll, onScrollEnd, settle, adoptIndex, updateDepth, updateOffscreen, syncScrollbar } from './carousel-scrolling.js';
import { loadNear, onMedia, readHash, writeHash, syncOther } from './carousel-sync.js';
import { arrow, playButton, pagesView, tabKey, indicator } from './carousel-controls.js';
import { slideBody, slotted, firstPaintVars, renderSlides, captionOf } from './carousel-slides.js';
import { measure, decorate } from './carousel-lifecycle.js';
import { render } from './carousel-render.js';

export type { WarCarouselOrientation, WarCarouselPagination, WarCarouselArrowPlacement, WarCarouselArrowVariant, WarCarouselIndicator, WarCarouselInactive, WarCarouselCaptions, WarCarouselState, WarCarouselIssue, WarCarouselRenderer } from './carousel-types.js';

registerMessages('carousel', 'en', carouselMessages);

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

  /** Loaded when one of their properties is set; `carousel/full` loads all. */
  static override features = defineFeatures({
    zoom: {
      props: { zoomable: false },
      load: () => import('./features/zoom.js'),
    },
    lightbox: {
      props: { enableLightbox: false },
      load: () => import('./features/lightbox.js'),
    },
  });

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

  private get track(): HTMLElement | null { return track(getCarouselHost(this)); }

  private get vertical(): boolean { return vertical(getCarouselHost(this)); }

  private get rtl(): boolean { return rtl(getCarouselHost(this)); }

  private get layered(): boolean { return layered(getCarouselHost(this)); }

  private get layout(): WarCarouselLayout { return layout(getCarouselHost(this)); }

  private get perView(): number { return perView(getCarouselHost(this)); }

  /** The slides as elements, whether slotted or drawn from `items`. */
  get slides(): HTMLElement[] { return slides(getCarouselHost(this)); }

  /** Number of slides, also those not drawn by virtualization. */
  get slideTotal(): number { return slideTotal(getCarouselHost(this)); }

  /** The indexes the carousel can stop at. */
  getSnaps(): number[] { return getSnaps(getCarouselHost(this)); }

  /** Whether autoplay is running right now. */
  get playing(): boolean { return playing(getCarouselHost(this)); }

  private get reducedMotion(): boolean { return reducedMotion(getCarouselHost(this)); }

  /** What the carousel is doing, for tests and debugging. */
  getState(): WarCarouselState { return getState(getCarouselHost(this)); }

  /** A controller with the same limits as this carousel, for other markup. */
  createController(): WarCarouselController { return createController(getCarouselHost(this)); }

  asText(): string[] { return asText(getCarouselHost(this)); }

  /** The text of a value that may hold one string per language. */
  resolveText(value: string | Record<string, string> | undefined): string { return resolveText(getCarouselHost(this), value); }

  /** Accessibility problems found in the slides, as data. */
  audit(): WarCarouselIssue[] { return audit(getCarouselHost(this)); }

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

  private now(): number { return now(getCarouselHost(this)); }

  private shareLightStyles(): void { shareLightStyles(getCarouselHost(this)); }

  private clampIndex(index: number): number { return clampIndex(getCarouselHost(this), index); }

  /** Shows a slide. Returns false when nothing changed. */
  goTo(index: number, cause: WarCarouselCause = 'api'): boolean { return goTo(getCarouselHost(this), index, cause); }

  next(cause: WarCarouselCause = 'api'): boolean { return next(getCarouselHost(this), cause); }

  prev(cause: WarCarouselCause = 'api'): boolean { return prev(getCarouselHost(this), cause); }

  /** Starts or resumes autoplay. */
  play(): void { play(getCarouselHost(this)); }

  /** Pauses autoplay until `play()` is called. */
  pause(): void { pause(getCarouselHost(this)); }

  private lastPlaying = false;

  private afterPlayChange(): void { afterPlayChange(getCarouselHost(this)); }

  private syncPlay(): void { syncPlay(getCarouselHost(this)); }

  private commit(index: number, cause: WarCarouselCause): void { commit(getCarouselHost(this), index, cause); }

  /** Pauses video, audio and players left behind on a slide. */
  private pauseMedia(index: number): void { pauseMedia(getCarouselHost(this), index); }

  private finishView(index: number): void { finishView(getCarouselHost(this), index); }

  private setHostVar(name: string, value: string): void { setHostVar(getCarouselHost(this), name, value); }

  private scrollPos(track: HTMLElement): number { return scrollPos(getCarouselHost(this), track); }

  private maxScroll(track: HTMLElement): number { return maxScroll(getCarouselHost(this), track); }

  private client(track: HTMLElement): number { return client(getCarouselHost(this), track); }

  private padding(): { start: number; end: number } { return padding(getCarouselHost(this)); }

  /** Scroll position that puts a slide in its snap place. */
  private targetFor(track: HTMLElement, slide: HTMLElement): number { return targetFor(getCarouselHost(this), track, slide); }

  private scrollToIndex(index: number, behavior: 'smooth' | 'instant'): void { scrollToIndex(getCarouselHost(this), index, behavior); }

  private scrollTrack(track: HTMLElement, logical: number, behavior: 'smooth' | 'instant',): void { scrollTrack(getCarouselHost(this), track, logical, behavior); }

  private markMoving(track: HTMLElement): void { markMoving(getCarouselHost(this), track); }

  private animateScroll(track: HTMLElement, target: number, ease: (t: number) => number,): void { animateScroll(getCarouselHost(this), track, target, ease); }

  private onScroll = (): void => onScroll(getCarouselHost(this));

  private scrollFrame = 0;

  private afterScroll(): void { afterScroll(getCarouselHost(this)); }

  private aim: number | null = null;

  /** `scrollend` also fires between the frames of an interrupted move. */
  private onScrollEnd(): void { onScrollEnd(getCarouselHost(this)); }

  private settle(): void { settle(getCarouselHost(this)); }

  /** Takes the slide the track rests on as the active one. */
  private adoptIndex(track: HTMLElement): void { adoptIndex(getCarouselHost(this), track); }

  private updateDepth(track: HTMLElement): void { updateDepth(getCarouselHost(this), track); }

  private updateOffscreen(): void { updateOffscreen(getCarouselHost(this)); }

  private syncScrollbar(progress: number): void { syncScrollbar(getCarouselHost(this), progress); }

  private loadNear(): void { loadNear(getCarouselHost(this)); }

  private onMedia(event: Event): void { onMedia(getCarouselHost(this), event); }

  private readHash(): void { readHash(getCarouselHost(this)); }

  private writeHash(): void { writeHash(getCarouselHost(this)); }

  private syncOther(index: number, cause: WarCarouselCause): void { syncOther(getCarouselHost(this), index, cause); }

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

  private owns(event: Event): boolean {
    const owner = event
      .composedPath()
      .find((node) => node instanceof WarCarousel);
    return owner === this;
  }

  private onKeydown = (event: KeyboardEvent): void => onKeydown(getCarouselHost(this), event);

  private onFocusIn = (event: FocusEvent): void => onFocusIn(getCarouselHost(this), event);

  private onFocusOut = (event: FocusEvent): void => onFocusOut(getCarouselHost(this), event);

  private onEnter = (): void => onEnter(getCarouselHost(this));

  private onLeave = (): void => onLeave(getCarouselHost(this));

  private onWheel = (event: WheelEvent): void => onWheel(getCarouselHost(this), event);

  private onPointerDown = (event: PointerEvent): void => onPointerDown(getCarouselHost(this), event);

  private onPointerMove = (event: PointerEvent): void => onPointerMove(getCarouselHost(this), event);

  private onPointerUp = (event: PointerEvent): void => onPointerUp(getCarouselHost(this), event);

  private onClick = (event: MouseEvent): void => onClick(getCarouselHost(this), event);

  private onDblClick = (event: MouseEvent): void => onDblClick(getCarouselHost(this), event);

  private pinchStart = 0;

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

  private arrow(dir: 'prev' | 'next'): TemplateResult { return arrow(getCarouselHost(this), dir); }

  private playButton(): TemplateResult | typeof nothing { return playButton(getCarouselHost(this)); }

  private pagesView(): TemplateResult | typeof nothing { return pagesView(getCarouselHost(this)); }

  private tabKey(event: KeyboardEvent, i: number, snaps: number[]): void { tabKey(getCarouselHost(this), event, i, snaps); }

  private indicator(): TemplateResult | typeof nothing { return indicator(getCarouselHost(this)); }

  private slideBody(item: WarCarouselItem, index: number,): TemplateResult | string | Node { return slideBody(getCarouselHost(this), item, index); }

  private slotted(): TemplateResult { return slotted(getCarouselHost(this)); }

  private onSlotChange = (): void => onSlotChange(getCarouselHost(this));

  /**
   * Geometry the first paint needs before anything is measured, so server HTML
   * and the first client frame have the final slide columns and ratio (no layout
   * shift). Measured values on the host take over as soon as they exist.
   */
  private firstPaintVars(): Record<string, string> { return firstPaintVars(getCarouselHost(this)); }

  private renderSlides(): TemplateResult { return renderSlides(getCarouselHost(this)); }

  protected override render(): TemplateResult { return render(getCarouselHost(this)); }

  private onScrub = (event: Event): void => onScrub(getCarouselHost(this), event);

  private captionOf(index: number): string { return captionOf(getCarouselHost(this), index); }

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
  private measure(): void { measure(getCarouselHost(this)); }

  private decorate(): void { decorate(getCarouselHost(this)); }
}

defineWarElement('carousel', WarCarousel);

declare global {
  interface HTMLElementTagNameMap {
    'war-carousel': WarCarousel;
  }
}
