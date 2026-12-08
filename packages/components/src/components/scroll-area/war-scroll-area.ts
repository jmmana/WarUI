import { themes } from '@warlockcode/warui-themes';
import { html, nothing, type PropertyValues } from 'lit';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  createScrollAreaController,
  thumbGeometry,
  offsetFromThumb,
  type WarScrollAreaAxis,
  type WarScrollAreaController,
} from './scroll-area-core.js';
import {
  warScrollAreaLocales,
  type WarScrollAreaMessages,
} from './scroll-area-messages.js';
import { scrollAreaStyles } from './scroll-area-styles.js';

export type WarScrollAreaOrientation = 'vertical' | 'horizontal' | 'both';
export type WarScrollAreaOverflow = 'auto' | 'scroll' | 'hidden';
export type WarScrollAreaGutter = 'auto' | 'stable' | 'both';
export type WarScrollAreaScrollbar = 'custom' | 'native' | 'auto';
export type WarScrollAreaVisibility =
  'auto' | 'always' | 'hover' | 'scroll' | 'never';
export type WarScrollAreaVariant = 'overlay' | 'classic' | 'minimal' | 'hidden';
export type WarScrollAreaSize = 'sm' | 'md' | 'lg';
export type WarScrollAreaColor = 'neutral' | 'primary' | 'accent';
export type WarScrollAreaTheme = 'auto' | 'light' | 'dark';
export type WarScrollAreaTrackClick = 'page' | 'jump';
export type WarScrollAreaChain = 'auto' | 'none' | 'parent';
export type WarScrollAreaOverscroll = 'auto' | 'contain' | 'none';
export type WarScrollAreaPrintMode = 'expand' | 'clip' | 'hide';
export type WarScrollAreaEasing = 'linear' | 'ease-out' | 'ease-in-out';
export type WarScrollAreaAnchor = 'auto' | 'none' | 'bottom';
export type WarScrollAreaSnap = 'none' | 'proximity' | 'mandatory';
export type WarScrollAreaMomentum = 'native' | 'custom' | 'none';
export type WarScrollAreaShadows = 'auto' | 'shadow' | 'fade' | 'none';
export type WarScrollAreaEdgeFeedback = 'none' | 'glow' | 'stretch';
export type WarScrollAreaEdge = 'top' | 'bottom' | 'start' | 'end';
export type WarScrollAreaCommand =
  'up' | 'down' | 'start' | 'end' | 'page-up' | 'page-down' | 'top' | 'bottom';

export interface WarScrollAreaMarker {
  /** Pixel offset inside the content, or a 0-1 share of it. */
  at: number;
  label?: string;
  color?: string;
}
export interface WarScrollAreaScrollOptions {
  top?: number;
  /** Measured from the inline start in both directions. */
  left?: number;
  behavior?: ScrollBehavior;
}
export interface WarScrollAreaElementOptions {
  block?: 'start' | 'center' | 'end' | 'nearest';
  inline?: 'start' | 'center' | 'end' | 'nearest';
  offset?: number;
  behavior?: ScrollBehavior;
}
export interface WarScrollAreaMetrics {
  scrollWidth: number;
  scrollHeight: number;
  clientWidth: number;
  clientHeight: number;
}
export interface WarScrollAreaScrollState {
  top: number;
  left: number;
  maxTop: number;
  maxLeft: number;
  progressX: number;
  progressY: number;
  atTop: boolean;
  atBottom: boolean;
  atStart: boolean;
  atEnd: boolean;
  overflowX: boolean;
  overflowY: boolean;
}
export interface WarScrollAreaEdgeDetail {
  edge: WarScrollAreaEdge;
}
export type WarScrollAreaTooltipFormat = (
  progress: number,
  state: WarScrollAreaScrollState,
) => string;

const defaultTrue = {
  fromAttribute: (value: string | null) => value !== 'false',
};
const css = (value: string | number) =>
  typeof value === 'number' || /^[\d.]+$/.test(value) ? `${value}px` : value;
const EASINGS: Record<WarScrollAreaEasing, (t: number) => number> = {
  linear: (t) => t,
  'ease-out': (t) => 1 - (1 - t) ** 3,
  'ease-in-out': (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
};
const KEYS: Record<string, WarScrollAreaCommand> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'start',
  ArrowRight: 'end',
  PageUp: 'page-up',
  PageDown: 'page-down',
  Home: 'top',
  End: 'bottom',
  ' ': 'page-down',
};
let ids = 0;
/** Capture fails for pointers that are already gone; dragging still works. */
const capture = (node: HTMLElement, pointer: number) => {
  try {
    node.setPointerCapture?.(pointer);
  } catch {
    // No active pointer with this id.
  }
};

export interface WarScrollAreaOverflowDetail {
  x: boolean;
  y: boolean;
}
export interface WarScrollAreaDragDetail {
  axis: WarScrollAreaAxis;
}
export interface WarScrollAreaStateDetail {
  state: 'idle' | 'hover' | 'scrolling' | 'dragging';
}
export interface WarScrollAreaPinDetail {
  pinned: boolean;
}
export interface WarScrollAreaSnapDetail {
  index: number;
}
export interface WarScrollAreaWindowDetail {
  top: number;
  height: number;
}
export interface WarScrollAreaOverscrollDetail {
  edge: WarScrollAreaEdge;
  active: boolean;
}
export interface WarScrollAreaKeyDetail {
  command: WarScrollAreaCommand;
}
export interface WarScrollAreaZoomDetail {
  zoom: number;
}
/**
 * Scroll container with custom, accessible scrollbars, edge cues, programmatic
 * control, gestures and position state.
 * @tag war-scroll-area
 *
 * @slot - Scrollable content.
 * @slot sticky-start - Content pinned above the viewport.
 * @slot sticky-end - Content pinned below the viewport.
 * @csspart base - Outer column.
 * @csspart area - Box holding the viewport and bars.
 * @csspart viewport - Scrolling element.
 * @csspart content - Content wrapper.
 * @csspart scrollbar-y - Vertical bar.
 * @csspart scrollbar-x - Horizontal bar.
 * @csspart track - Bar track.
 * @csspart thumb-y - Vertical thumb.
 * @csspart thumb-x - Horizontal thumb.
 * @csspart corner - Junction of the two bars.
 * @csspart marker - Track marker.
 * @csspart edge - Edge shadow.
 * @csspart tooltip - Position tooltip.
 * @csspart arrow - Arrow button.
 *
 * @fires {CustomEvent<WarScrollAreaScrollState>} war-scroll - The position changed.
 * @fires {CustomEvent<WarScrollAreaScrollState>} war-scroll-end - Scrolling stopped.
 * @fires {CustomEvent<WarScrollAreaEdgeDetail>} war-reach-start - Top or inline start reached.
 * @fires {CustomEvent<WarScrollAreaEdgeDetail>} war-reach-end - Bottom or inline end reached.
 * @fires {CustomEvent<WarScrollAreaOverflowDetail>} war-overflow-change - Overflow appeared or vanished.
 * @fires {CustomEvent<WarScrollAreaMetrics>} war-metrics-change - Content or viewport size changed.
 * @fires {CustomEvent<WarScrollAreaEdgeDetail>} war-scroll-chain - Input passed on to the parent.
 * @fires {CustomEvent<WarScrollAreaDragDetail>} war-thumb-drag-start - Thumb drag began.
 * @fires {CustomEvent<WarScrollAreaDragDetail>} war-thumb-drag - Thumb moved.
 * @fires {CustomEvent<WarScrollAreaDragDetail>} war-thumb-drag-end - Thumb drag ended.
 * @fires {CustomEvent<WarScrollAreaMarker>} war-marker-click - A marker was chosen.
 * @fires {CustomEvent<WarScrollAreaStateDetail>} war-state-change - idle, hover, scrolling or dragging.
 * @fires {CustomEvent<WarScrollAreaPinDetail>} war-pin-change - Stick-to-bottom state changed.
 * @fires {CustomEvent<WarScrollAreaSnapDetail>} war-snap-change - Another child is snapped.
 * @fires {CustomEvent<WarScrollAreaEdgeDetail>} war-load-more - The load threshold was crossed.
 * @fires {CustomEvent<WarScrollAreaWindowDetail>} war-viewport-change - Visible virtual window.
 * @fires {CustomEvent<WarScrollAreaOverscrollDetail>} war-overscroll-change - Input pushed past an edge.
 * @fires {CustomEvent<WarScrollAreaEdgeDetail>} war-edge-feedback - Glow or stretch shown.
 * @fires {CustomEvent<null>} war-refresh - Pull to refresh released.
 * @fires {CustomEvent<WarScrollAreaKeyDetail>} war-key-scroll - A keyboard command ran.
 * @fires {CustomEvent<WarScrollAreaZoomDetail>} war-zoom-change - Zoom changed.
 */
export class WarScrollArea extends WarElement {
  static override styles = [WarElement.styles, scrollAreaStyles];

  static override properties = {
    orientation: { type: String, reflect: true },
    height: { type: String },
    maxHeight: { type: String, attribute: 'max-height' },
    width: { type: String },
    maxWidth: { type: String, attribute: 'max-width' },
    overflowX: { type: String, attribute: 'overflow-x' },
    overflowY: { type: String, attribute: 'overflow-y' },
    gutter: { type: String },
    fill: { type: Boolean, reflect: true },
    scrollbar: { type: String },
    scrollbarVisibility: { type: String, attribute: 'scrollbar-visibility' },
    autoHideDelay: { type: Number, attribute: 'auto-hide-delay' },
    variant: { type: String, reflect: true },
    size: { type: String, reflect: true },
    color: { type: String, reflect: true },
    theme: { type: String, reflect: true },
    thickness: { type: Number },
    hoverSize: { type: Number, attribute: 'hover-size' },
    minThumbSize: { type: Number, attribute: 'min-thumb-size' },
    maxThumbSize: { type: Number, attribute: 'max-thumb-size' },
    placementY: { type: String, attribute: 'placement-y', reflect: true },
    placementX: { type: String, attribute: 'placement-x', reflect: true },
    trackClick: { type: String, attribute: 'track-click' },
    pageOverlap: { type: Number, attribute: 'page-overlap' },
    arrows: { type: Boolean },
    arrowStep: { type: Number, attribute: 'arrow-step' },
    arrowRepeatDelay: { type: Number, attribute: 'arrow-repeat-delay' },
    markers: { type: Array },
    corner: { converter: defaultTrue },
    chain: { type: String },
    chainDelay: { type: Number, attribute: 'chain-delay' },
    chainAxis: { type: String, attribute: 'chain-axis' },
    overscroll: { type: String },
    insetTop: { type: Number, attribute: 'inset-top' },
    insetBottom: { type: Number, attribute: 'inset-bottom' },
    insetStart: { type: Number, attribute: 'inset-start' },
    insetEnd: { type: Number, attribute: 'inset-end' },
    printMode: { type: String, attribute: 'print-mode', reflect: true },
    printPreview: { type: Boolean, attribute: 'print-preview', reflect: true },
    forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },
    smooth: { type: Boolean },
    duration: { type: Number },
    easing: { type: String },
    respectReducedMotion: {
      converter: defaultTrue,
      attribute: 'respect-reduced-motion',
    },
    anchor: { type: String },
    anchorNode: { attribute: false },
    stickToBottom: { type: Boolean, attribute: 'stick-to-bottom' },
    snap: { type: String },
    snapAlign: { type: String, attribute: 'snap-align' },
    snapStop: { type: String, attribute: 'snap-stop' },
    persistKey: { type: String, attribute: 'persist-key' },
    persistStorage: { type: String, attribute: 'persist-storage' },
    hashScroll: { type: Boolean, attribute: 'hash-scroll' },
    anchorOffset: { type: Number, attribute: 'anchor-offset' },
    loadThreshold: { type: Number, attribute: 'load-threshold' },
    loading: { type: Boolean, reflect: true },
    exhausted: { type: Boolean },
    reachEndThreshold: { type: Number, attribute: 'reach-end-threshold' },
    throttle: { type: Number },
    virtualSize: { type: Number, attribute: 'virtual-size' },
    wheelSpeed: { type: Number, attribute: 'wheel-speed' },
    wheelToHorizontal: { type: Boolean, attribute: 'wheel-to-horizontal' },
    shiftWheelHorizontal: {
      converter: defaultTrue,
      attribute: 'shift-wheel-horizontal',
    },
    wheelPassive: { type: Boolean, attribute: 'wheel-passive' },
    momentum: { type: String },
    friction: { type: Number },
    dragToScroll: { type: Boolean, attribute: 'drag-to-scroll' },
    dragThreshold: { type: Number, attribute: 'drag-threshold' },
    locked: { type: Boolean, reflect: true },
    scrollShadows: { type: String, attribute: 'scroll-shadows' },
    edgeSize: { type: Number, attribute: 'edge-size' },
    edgeFeedback: { type: String, attribute: 'edge-feedback' },
    pullToRefresh: { type: Boolean, attribute: 'pull-to-refresh' },
    pullThreshold: { type: Number, attribute: 'pull-threshold' },
    refreshing: { type: Boolean, reflect: true },
    autoScrollOnDrag: { type: Boolean, attribute: 'auto-scroll-on-drag' },
    autoScrollSpeed: { type: Number, attribute: 'auto-scroll-speed' },
    autoScrollZone: { type: Number, attribute: 'auto-scroll-zone' },
    keyboard: { converter: defaultTrue },
    keyStep: { type: Number, attribute: 'key-step' },
    pageStepRatio: { type: Number, attribute: 'page-step-ratio' },
    keymap: { type: Object },
    zoom: { type: Number },
    zoomable: { type: Boolean },
    zoomOrigin: { type: String, attribute: 'zoom-origin' },
    label: { type: String },
    labelledby: { type: String },
    focusableWhenScrollable: {
      converter: defaultTrue,
      attribute: 'focusable-when-scrollable',
    },
    accessibleScrollbars: { type: Boolean, attribute: 'accessible-scrollbars' },
    announceBoundaries: { type: Boolean, attribute: 'announce-boundaries' },
    itemSelector: { type: String, attribute: 'item-selector' },
    locale: { type: String },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    messages: { type: Object },
    isolateBidi: { converter: defaultTrue, attribute: 'isolate-bidi' },
    showPositionTooltip: { type: Boolean, attribute: 'show-position-tooltip' },
    formatTooltip: { attribute: false },
    announcement: { state: true },
    tip: { state: true },
    pull: { state: true },
    glow: { state: true },
  };

  declare orientation: WarScrollAreaOrientation;
  declare height: string | number | undefined;
  declare maxHeight: string | number | undefined;
  declare width: string | number | undefined;
  declare maxWidth: string | number | undefined;
  declare overflowX: WarScrollAreaOverflow | undefined;
  declare overflowY: WarScrollAreaOverflow | undefined;
  declare gutter: WarScrollAreaGutter;
  declare fill: boolean;
  declare scrollbar: WarScrollAreaScrollbar;
  declare scrollbarVisibility: WarScrollAreaVisibility | undefined;
  declare autoHideDelay: number;
  declare variant: WarScrollAreaVariant | undefined;
  declare size: WarScrollAreaSize | undefined;
  declare color: WarScrollAreaColor;
  declare theme: WarScrollAreaTheme;
  declare thickness: number | undefined;
  declare hoverSize: number | undefined;
  declare minThumbSize: number;
  declare maxThumbSize: number | undefined;
  declare placementY: 'start' | 'end';
  declare placementX: 'top' | 'bottom';
  declare trackClick: WarScrollAreaTrackClick;
  declare pageOverlap: number;
  declare arrows: boolean;
  declare arrowStep: number;
  declare arrowRepeatDelay: number;
  declare markers: WarScrollAreaMarker[] | undefined;
  declare corner: boolean;
  declare chain: WarScrollAreaChain;
  declare chainDelay: number;
  declare chainAxis: 'x' | 'y' | 'both';
  declare overscroll: WarScrollAreaOverscroll;
  declare insetTop: number;
  declare insetBottom: number;
  declare insetStart: number;
  declare insetEnd: number;
  declare printMode: WarScrollAreaPrintMode;
  declare printPreview: boolean;
  declare forcedColors: boolean;
  declare smooth: boolean;
  declare duration: number;
  declare easing: WarScrollAreaEasing;
  declare respectReducedMotion: boolean;
  declare anchor: WarScrollAreaAnchor;
  declare anchorNode: Element | undefined;
  declare stickToBottom: boolean;
  declare snap: WarScrollAreaSnap;
  declare snapAlign: 'start' | 'center' | 'end';
  declare snapStop: 'normal' | 'always';
  declare persistKey: string;
  declare persistStorage: 'local' | 'session';
  declare hashScroll: boolean;
  declare anchorOffset: number;
  declare loadThreshold: number;
  declare loading: boolean;
  declare exhausted: boolean;
  declare reachEndThreshold: number;
  declare throttle: number;
  declare virtualSize: number;
  declare wheelSpeed: number;
  declare wheelToHorizontal: boolean;
  declare shiftWheelHorizontal: boolean;
  declare wheelPassive: boolean;
  declare momentum: WarScrollAreaMomentum;
  declare friction: number;
  declare dragToScroll: boolean;
  declare dragThreshold: number;
  declare locked: boolean;
  declare scrollShadows: WarScrollAreaShadows | undefined;
  declare edgeSize: number | undefined;
  declare edgeFeedback: WarScrollAreaEdgeFeedback;
  declare pullToRefresh: boolean;
  declare pullThreshold: number;
  declare refreshing: boolean;
  declare autoScrollOnDrag: boolean;
  declare autoScrollSpeed: number;
  declare autoScrollZone: number;
  declare keyboard: boolean;
  declare keyStep: number;
  declare pageStepRatio: number;
  declare keymap: Record<string, WarScrollAreaCommand> | undefined;
  declare zoom: number;
  declare zoomable: boolean;
  declare zoomOrigin: 'pointer' | 'center' | 'start';
  declare label: string;
  declare labelledby: string;
  declare focusableWhenScrollable: boolean;
  declare accessibleScrollbars: boolean;
  declare announceBoundaries: boolean;
  declare itemSelector: string;
  declare locale: string;
  declare numberingSystem: string;
  declare messages: Partial<WarScrollAreaMessages> | undefined;
  declare isolateBidi: boolean;
  declare showPositionTooltip: boolean;
  declare formatTooltip: WarScrollAreaTooltipFormat | undefined;
  declare private announcement: string;
  declare private tip: string;
  declare private pull: string;
  declare private glow: string;

  constructor() {
    super();
    this.orientation = 'vertical';
    this.gutter = 'auto';
    this.fill = false;
    this.scrollbar = 'custom';
    this.autoHideDelay = 800;
    this.color = 'neutral';
    this.theme = 'auto';
    this.minThumbSize = 24;
    this.placementY = 'end';
    this.placementX = 'bottom';
    this.trackClick = 'page';
    this.pageOverlap = 0;
    this.arrows = false;
    this.arrowStep = 40;
    this.arrowRepeatDelay = 300;
    this.corner = true;
    this.chain = 'auto';
    this.chainDelay = 0;
    this.chainAxis = 'both';
    this.overscroll = 'auto';
    this.insetTop = 0;
    this.insetBottom = 0;
    this.insetStart = 0;
    this.insetEnd = 0;
    this.printMode = 'expand';
    this.printPreview = false;
    this.forcedColors = false;
    this.smooth = false;
    this.duration = 0;
    this.easing = 'ease-out';
    this.respectReducedMotion = true;
    this.anchor = 'auto';
    this.stickToBottom = false;
    this.snap = 'none';
    this.snapAlign = 'start';
    this.snapStop = 'normal';
    this.persistKey = '';
    this.persistStorage = 'session';
    this.hashScroll = false;
    this.anchorOffset = 0;
    this.loadThreshold = 0;
    this.loading = false;
    this.exhausted = false;
    this.reachEndThreshold = 24;
    this.throttle = 0;
    this.virtualSize = 0;
    this.wheelSpeed = 1;
    this.wheelToHorizontal = false;
    this.shiftWheelHorizontal = true;
    this.wheelPassive = false;
    this.momentum = 'native';
    this.friction = 0.92;
    this.dragToScroll = false;
    this.dragThreshold = 4;
    this.locked = false;
    this.edgeFeedback = 'none';
    this.pullToRefresh = false;
    this.pullThreshold = 60;
    this.refreshing = false;
    this.autoScrollOnDrag = false;
    this.autoScrollSpeed = 8;
    this.autoScrollZone = 32;
    this.keyboard = true;
    this.keyStep = 40;
    this.pageStepRatio = 0.9;
    this.zoom = 1;
    this.zoomable = false;
    this.zoomOrigin = 'pointer';
    this.label = '';
    this.labelledby = '';
    this.focusableWhenScrollable = true;
    this.accessibleScrollbars = false;
    this.announceBoundaries = false;
    this.itemSelector = '';
    this.locale = '';
    this.numberingSystem = '';
    this.isolateBidi = true;
    this.showPositionTooltip = false;
    this.announcement = '';
    this.tip = '';
    this.pull = '';
    this.glow = '';
  }

  private readonly uid = `war-scroll-${++ids}`;
  private controller: WarScrollAreaController | undefined;
  private frame = 0;
  private endTimer: ReturnType<typeof setTimeout> | undefined;
  private hideTimer: ReturnType<typeof setTimeout> | undefined;
  private repeatTimer: ReturnType<typeof setTimeout> | undefined;
  private glowTimer: ReturnType<typeof setTimeout> | undefined;
  private animation = 0;
  private auto = 0;
  private autoDelta = { x: 0, y: 0 };
  private inertia = 0;
  private emittedAt = 0;
  private lastOverflow = '';
  private lastMetrics = '';
  private lastEdges = { top: true, bottom: false, start: true, end: false };
  private loadedAt = -1;
  private snapped = -1;
  private chainSince = 0;
  private hovering = false;
  private scrolling = false;
  private dragging: WarScrollAreaAxis | null = null;
  private activity = 'idle';
  private anchorTop: number | undefined;
  private wheelPassiveBound: boolean | undefined;
  private restored = false;
  private themed: string[] = [];
  private gesture:
    | {
        id: number;
        x: number;
        y: number;
        lastX: number;
        lastY: number;
        vx: number;
        vy: number;
        moved: boolean;
        pull: boolean;
      }
    | undefined;
  private pinnedState = true;

  /** Whether stick-to-bottom is currently following new content. */
  get pinned(): boolean {
    return this.pinnedState;
  }

  private get viewport(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part~="viewport"]');
  }

  /** The element that actually scrolls, for virtualization libraries. */
  getViewport(): HTMLElement | null {
    return this.viewport;
  }

  get viewportElement(): HTMLElement | null {
    return this.viewport;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.disposables.add(WarUIConfig.subscribe(() => this.requestUpdate()));
    this.disposables.add(() => this.release());
    if (this.hasUpdated) this.observe();
  }

  private release(): void {
    const view = this.ownerDocument.defaultView;
    for (const id of [this.frame, this.animation, this.auto, this.inertia])
      if (id) view?.cancelAnimationFrame(id);
    this.frame = this.animation = this.auto = this.inertia = 0;
    for (const timer of [
      this.endTimer,
      this.hideTimer,
      this.repeatTimer,
      this.glowTimer,
    ])
      clearTimeout(timer);
    this.controller?.destroy();
    this.controller = undefined;
    this.gesture = undefined;
    this.dragging = null;
    this.wheelPassiveBound = undefined;
    this.viewport?.removeEventListener('wheel', this.onWheel);
  }

  private observe(): void {
    const viewport = this.viewport;
    const view = this.ownerDocument.defaultView;
    if (!viewport || !view) return;
    this.controller?.destroy();
    this.controller = createScrollAreaController({
      viewport,
      track: (axis) => this.trackLength(axis),
      minThumbSize: this.minThumbSize,
      maxThumbSize: this.maxThumbSize,
    });
    const content = this.renderRoot.querySelector('[part~="content"]')!;
    if (view.ResizeObserver) {
      // Deferred to the next frame, so a resize never loops.
      const resize = new view.ResizeObserver(() => this.schedule(true));
      resize.observe(viewport);
      resize.observe(content);
      this.disposables.add(() => resize.disconnect());
    }
    const mutation = new view.MutationObserver(() => this.contentChanged());
    mutation.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    this.disposables.add(() => mutation.disconnect());
    const hash = () => this.followHash(view.location.hash);
    view.addEventListener('hashchange', hash);
    this.disposables.add(() => view.removeEventListener('hashchange', hash));
    this.bindWheel();
  }

  private bindWheel(): void {
    const viewport = this.viewport;
    if (!viewport || this.wheelPassiveBound === this.wheelPassive) return;
    viewport.removeEventListener('wheel', this.onWheel);
    viewport.addEventListener('wheel', this.onWheel, {
      passive: this.wheelPassive,
    });
    this.wheelPassiveBound = this.wheelPassive;
  }

  protected override firstUpdated(): void {
    this.observe();
    if (this.persistKey) this.restoreScroll();
    if (this.hashScroll)
      this.followHash(this.ownerDocument.defaultView?.location.hash ?? '');
    this.restored = true;
  }

  protected override updated(changed: PropertyValues): void {
    this.applyStyles();
    this.bindWheel();
    if (changed.has('zoom') && changed.get('zoom') !== undefined)
      this.emit('zoom-change', { zoom: this.zoom });
    if (changed.has('stickToBottom') && this.stickToBottom) this.scrollToEnd();
    if (
      (changed.has('minThumbSize') || changed.has('maxThumbSize')) &&
      this.controller
    )
      this.observe();
    if (
      changed.has('persistKey') &&
      changed.get('persistKey') !== undefined &&
      this.restored
    )
      this.restoreScroll();
    this.recalculate();
    if (isDevMode()) this.diagnose();
  }

  private get config() {
    return WarUIConfig.get().scrollArea ?? {};
  }

  private get resolvedVariant(): WarScrollAreaVariant {
    return this.variant ?? this.config.variant ?? 'overlay';
  }

  private get resolvedVisibility(): WarScrollAreaVisibility {
    return (
      this.scrollbarVisibility ?? this.config.scrollbarVisibility ?? 'auto'
    );
  }

  private get resolvedShadows(): WarScrollAreaShadows {
    return this.scrollShadows ?? this.config.scrollShadows ?? 'none';
  }

  private get isNative(): boolean {
    if (this.scrollbar !== 'auto') return this.scrollbar === 'native';
    return !!this.ownerDocument.defaultView?.matchMedia?.('(pointer: coarse)')
      .matches;
  }

  private get reducedMotion(): boolean {
    const respect =
      WarUIConfig.get().respectReducedMotion ?? this.respectReducedMotion;
    return (
      respect &&
      !!this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches
    );
  }

  private get resolvedLocale(): string {
    return (
      this.locale ||
      WarUIConfig.get().locale ||
      closestAttribute(this, 'lang') ||
      'en'
    );
  }

  private get text(): WarScrollAreaMessages {
    const locale = this.resolvedLocale.toLowerCase();
    return {
      ...warScrollAreaLocales['en']!,
      ...(warScrollAreaLocales[locale] ??
        warScrollAreaLocales[locale.split('-')[0]!]),
      ...WarUIConfig.get().i18n,
      ...this.messages,
    };
  }

  private formatNumber(
    value: number,
    options: Intl.NumberFormatOptions = {},
  ): string {
    const system = this.numberingSystem ? `-u-nu-${this.numberingSystem}` : '';
    try {
      return new Intl.NumberFormat(
        this.resolvedLocale + system,
        options,
      ).format(value);
    } catch {
      return String(value);
    }
  }

  private isolate(value: string): string {
    return this.isolateBidi && /[֐-ࣿ]/.test(value) ? `⁨${value}⁩` : value;
  }

  /* ---------- layout ---------- */

  private applyStyles(): void {
    const viewport = this.viewport;
    if (!viewport) return;
    const set = (node: HTMLElement, name: string, value: string) => {
      if (value) node.style.setProperty(name, value);
      else node.style.removeProperty(name);
    };
    this.setAttribute('data-variant', this.resolvedVariant);
    this.setAttribute('data-size', this.size ?? this.config.size ?? 'md');
    this.toggleAttribute('data-native', this.isNative);
    this.toggleAttribute('data-reduced-motion', this.reducedMotion);
    const base = this.renderRoot.querySelector<HTMLElement>('[part~="base"]')!;
    const area = this.renderRoot.querySelector<HTMLElement>('[part~="area"]')!;
    const content =
      this.renderRoot.querySelector<HTMLElement>('[part~="content"]')!;
    const sizing = (value: string | number | undefined) =>
      value === undefined || value === '' ? '' : css(value);
    set(base, 'block-size', sizing(this.height));
    set(base, 'max-block-size', sizing(this.maxHeight));
    set(base, 'inline-size', sizing(this.width));
    set(base, 'max-inline-size', sizing(this.maxWidth));
    const x =
      this.overflowX ?? (this.orientation === 'vertical' ? 'hidden' : 'auto');
    const y =
      this.overflowY ?? (this.orientation === 'horizontal' ? 'hidden' : 'auto');
    set(viewport, 'overflow-x', this.locked ? 'hidden' : x);
    set(viewport, 'overflow-y', this.locked ? 'hidden' : y);
    // Reserve room for the bar so content never sits under it.
    const reserve =
      !this.isNative &&
      (this.gutter !== 'auto' ||
        (this.resolvedVariant === 'classic' &&
          viewport.scrollHeight > viewport.clientHeight));
    const size = 'var(--war-scroll-gutter-size, var(--_size))';
    set(area, 'padding-inline-end', reserve ? size : '');
    set(
      area,
      'padding-inline-start',
      reserve && this.gutter === 'both' ? size : '',
    );
    set(
      viewport,
      'scrollbar-gutter',
      this.isNative && this.gutter !== 'auto'
        ? this.gutter === 'both'
          ? 'stable both-edges'
          : 'stable'
        : '',
    );
    set(
      viewport,
      'overscroll-behavior',
      this.chain === 'none'
        ? 'contain'
        : this.overscroll === 'auto'
          ? ''
          : this.overscroll,
    );
    set(
      viewport,
      'scroll-snap-type',
      this.snap === 'none'
        ? ''
        : `${this.orientation === 'horizontal' ? 'x' : this.orientation === 'both' ? 'both' : 'y'} ${this.snap}`,
    );
    set(viewport, 'overflow-anchor', this.anchor === 'none' ? 'none' : '');
    const insets = {
      'scroll-padding-block-start': this.insetTop,
      'scroll-padding-block-end': this.insetBottom,
      'scroll-padding-inline-start': this.insetStart,
      'scroll-padding-inline-end': this.insetEnd,
    };
    for (const [name, value] of Object.entries(insets))
      set(viewport, name, value ? `${value}px` : '');
    const bar = this.renderRoot.querySelector<HTMLElement>(
      '[part~="scrollbar-y"]',
    )!;
    set(bar, 'inset-block-start', this.insetTop ? `${this.insetTop}px` : '');
    set(
      bar,
      'inset-block-end',
      this.insetBottom ? `${this.insetBottom}px` : '',
    );
    set(
      viewport,
      'touch-action',
      this.momentum !== 'native' ? 'none' : this.zoomable ? 'pan-x pan-y' : '',
    );
    set(viewport, 'cursor', this.dragToScroll ? 'grab' : '');
    set(content, 'zoom', this.zoom !== 1 ? String(this.zoom) : '');
    const spacer =
      this.renderRoot.querySelector<HTMLElement>('[part~="spacer"]')!;
    set(
      spacer,
      'min-block-size',
      this.virtualSize ? `${this.virtualSize}px` : '',
    );
    set(this, '--war-scroll-size', this.thickness ? `${this.thickness}px` : '');
    set(
      this,
      '--war-scroll-hover-size',
      this.hoverSize ? `${this.hoverSize}px` : '',
    );
    set(
      this,
      '--war-scroll-shadow-size',
      this.edgeSize ? `${this.edgeSize}px` : '',
    );
    if (this.snap !== 'none')
      for (const child of this.items()) {
        child.style.setProperty('scroll-snap-align', this.snapAlign);
        child.style.setProperty('scroll-snap-stop', this.snapStop);
      }
    this.applyTheme();
  }

  private applyTheme(): void {
    for (const name of this.themed) this.style.removeProperty(name);
    this.themed = [];
    if (this.theme === 'auto') return;
    const colors = themes[this.theme] as Record<string, string>;
    const tokens: Record<string, string> = {
      color: 'var(--war-color-on-surface)',
      background: 'var(--war-color-surface)',
    };
    for (const [key, value] of Object.entries(colors))
      tokens[`--war-color-${key}`] = value;
    for (const [name, value] of Object.entries(tokens)) {
      this.style.setProperty(name, value);
      this.themed.push(name);
    }
  }

  private items(): HTMLElement[] {
    if (this.itemSelector)
      return [...this.querySelectorAll<HTMLElement>(this.itemSelector)];
    let children = [...this.children].filter(
      (node) => !node.slot,
    ) as HTMLElement[];
    // A single wrapper (a list or a row) holds the real items.
    if (children.length === 1)
      children = [...children[0]!.children] as HTMLElement[];
    return children;
  }

  private contentChanged(): void {
    if ((this.stickToBottom || this.anchor === 'bottom') && this.pinned)
      this.jumpToBottom();
    else if (this.anchorNode?.isConnected && this.anchorTop !== undefined) {
      const viewport = this.viewport;
      if (viewport)
        viewport.scrollTop += this.offsetOf(this.anchorNode) - this.anchorTop;
    }
    this.schedule(true);
  }

  private offsetOf(node: Element): number {
    return (
      node.getBoundingClientRect().top -
      (this.viewport?.getBoundingClientRect().top ?? 0)
    );
  }

  private jumpToBottom(): void {
    const viewport = this.viewport;
    if (viewport) viewport.scrollTop = viewport.scrollHeight;
  }

  private trackLength(axis: WarScrollAreaAxis): number {
    const track = this.renderRoot.querySelector<HTMLElement>(
      `[part~="track-${axis}"]`,
    );
    const viewport = this.viewport;
    return (
      (axis === 'y' ? track?.clientHeight : track?.clientWidth) ||
      (axis === 'y' ? viewport?.clientHeight : viewport?.clientWidth) ||
      0
    );
  }

  private schedule(resized = false): void {
    const view = this.ownerDocument.defaultView;
    if (!view || this.frame) return;
    this.frame = view.requestAnimationFrame(() => {
      this.frame = 0;
      if (resized) this.applyStyles();
      this.recalculate();
    });
  }

  /** Re-reads sizes and refreshes thumbs, state attributes and edge cues now. */
  recalculate(): void {
    const viewport = this.viewport;
    if (!viewport) return;
    const state = this.getScrollState();
    const metrics = this.getMetrics();
    const overflow = `${state.overflowX} ${state.overflowY}`;
    if (overflow !== this.lastOverflow) {
      const first = !this.lastOverflow;
      this.lastOverflow = overflow;
      if (!first || state.overflowX || state.overflowY)
        this.emit('overflow-change', {
          x: state.overflowX,
          y: state.overflowY,
        });
    }
    const measured = JSON.stringify(metrics);
    if (measured !== this.lastMetrics) {
      this.lastMetrics = measured;
      this.emit<WarScrollAreaMetrics>('metrics-change', metrics);
    }
    this.toggleAttribute('data-war-overflow-x', state.overflowX);
    this.toggleAttribute('data-war-overflow-y', state.overflowY);
    this.toggleAttribute(
      'data-war-at-start',
      this.orientation === 'horizontal' ? state.atStart : state.atTop,
    );
    this.toggleAttribute(
      'data-war-at-end',
      this.orientation === 'horizontal' ? state.atEnd : state.atBottom,
    );
    // Only a region that actually scrolls takes a tab stop.
    const focusable =
      this.focusableWhenScrollable && (state.overflowX || state.overflowY);
    if (focusable) viewport.setAttribute('tabindex', '0');
    else viewport.removeAttribute('tabindex');
    this.drawThumbs(state, metrics);
    this.drawEdges(state);
    if (this.anchorNode) this.anchorTop = this.offsetOf(this.anchorNode);
  }

  private drawThumbs(
    state: WarScrollAreaScrollState,
    metrics: WarScrollAreaMetrics,
  ): void {
    const visibility = this.resolvedVisibility;
    const overlayIdle =
      visibility === 'hover'
        ? !this.hovering && !this.dragging
        : visibility === 'scroll'
          ? !this.scrolling && !this.dragging
          : false;
    for (const axis of ['x', 'y'] as const) {
      const bar = this.renderRoot.querySelector<HTMLElement>(
        `[part~="scrollbar-${axis}"]`,
      );
      if (!bar) continue;
      const y = axis === 'y';
      const mode = y ? this.overflowY : this.overflowX;
      const overflowing = y ? state.overflowY : state.overflowX;
      bar.hidden =
        this.isNative ||
        visibility === 'never' ||
        !(overflowing || mode === 'scroll' || visibility === 'always') ||
        (!y && this.orientation === 'vertical' && mode === undefined) ||
        (y && this.orientation === 'horizontal' && mode === undefined);
      bar.toggleAttribute('data-hidden', overlayIdle);
      if (bar.hidden) continue;
      const track = this.trackLength(axis);
      const { size, position } = thumbGeometry({
        viewport: y ? metrics.clientHeight : metrics.clientWidth,
        content: y ? metrics.scrollHeight : metrics.scrollWidth,
        offset: y ? state.top : state.left,
        track,
        minSize: this.minThumbSize,
        maxSize: this.maxThumbSize,
      });
      const thumb = bar.querySelector<HTMLElement>('[part~="thumb"]')!;
      thumb.hidden = !size;
      thumb.style.setProperty(y ? 'block-size' : 'inline-size', `${size}px`);
      const signed = !y && this.direction === 'rtl' ? -position : position;
      thumb.style.setProperty(
        'transform',
        y
          ? `translate3d(0, ${position}px, 0)`
          : `translate3d(${signed}px, 0, 0)`,
      );
      if (this.accessibleScrollbars)
        bar.setAttribute(
          'aria-valuenow',
          String(Math.round((y ? state.progressY : state.progressX) * 100)),
        );
    }
    const corner =
      this.renderRoot.querySelector<HTMLElement>('[part~="corner"]');
    if (corner)
      corner.hidden = [
        ...this.renderRoot.querySelectorAll<HTMLElement>('[part~="scrollbar"]'),
      ].some((bar) => bar.hidden);
    for (const marker of this.renderRoot.querySelectorAll<HTMLElement>(
      '[part~="marker"]',
    )) {
      const at = Number(marker.dataset['at']);
      const share = at <= 1 ? at : at / (metrics.scrollHeight || 1);
      marker.style.setProperty(
        'inset-block-start',
        `${Math.min(1, share) * 100}%`,
      );
      if (marker.dataset['color'])
        marker.style.setProperty('background', marker.dataset['color']);
    }
  }

  private drawEdges(state: WarScrollAreaScrollState): void {
    const mode = this.resolvedShadows;
    const on: Record<WarScrollAreaEdge, boolean> = {
      top: state.overflowY && !state.atTop,
      bottom: state.overflowY && !state.atBottom,
      start: state.overflowX && !state.atStart,
      end: state.overflowX && !state.atEnd,
    };
    for (const [edge, visible] of Object.entries(on))
      this.renderRoot
        .querySelector(`[part~="edge-${edge}"]`)
        ?.toggleAttribute(
          'data-on',
          visible && (mode === 'shadow' || mode === 'auto'),
        );
    const viewport = this.viewport!;
    if (mode !== 'fade') {
      viewport.style.removeProperty('mask-image');
      return;
    }
    const size = 'var(--war-scroll-shadow-size, 1.5rem)';
    const horizontal = this.orientation === 'horizontal';
    const rtl = this.direction === 'rtl';
    const first = horizontal ? on.start : on.top;
    const last = horizontal ? on.end : on.bottom;
    const to = horizontal ? (rtl ? 'to left' : 'to right') : 'to bottom';
    viewport.style.setProperty(
      'mask-image',
      `linear-gradient(${to}, transparent, black ${first ? size : '0px'}, black calc(100% - ${last ? size : '0px'}), transparent)`,
    );
  }

  /* ---------- state and methods ---------- */

  getMetrics(): WarScrollAreaMetrics {
    const viewport = this.viewport;
    return {
      scrollWidth: viewport?.scrollWidth ?? 0,
      scrollHeight: viewport?.scrollHeight ?? 0,
      clientWidth: viewport?.clientWidth ?? 0,
      clientHeight: viewport?.clientHeight ?? 0,
    };
  }

  getScrollState(): WarScrollAreaScrollState {
    const metrics = this.getMetrics();
    const viewport = this.viewport;
    const top = viewport?.scrollTop ?? 0;
    const left = Math.abs(viewport?.scrollLeft ?? 0);
    const maxTop = Math.max(0, metrics.scrollHeight - metrics.clientHeight);
    const maxLeft = Math.max(0, metrics.scrollWidth - metrics.clientWidth);
    return {
      top,
      left,
      maxTop,
      maxLeft,
      progressX: maxLeft ? Math.min(1, left / maxLeft) : 0,
      progressY: maxTop ? Math.min(1, top / maxTop) : 0,
      atTop: top <= 1,
      atBottom: top >= maxTop - 1,
      atStart: left <= 1,
      atEnd: left >= maxLeft - 1,
      overflowX: maxLeft > 1 && this.orientation !== 'vertical',
      overflowY: maxTop > 1 && this.orientation !== 'horizontal',
    };
  }

  get hasOverflow(): boolean {
    const state = this.getScrollState();
    return state.overflowX || state.overflowY;
  }

  get scrollProgressX(): number {
    return this.getScrollState().progressX;
  }

  /** Thumb length in pixels. */
  thumbSize(axis: WarScrollAreaAxis = 'y'): number {
    return (
      this.controller?.getState()[axis === 'y' ? 'thumbY' : 'thumbX'].size ?? 0
    );
  }

  override get scrollTop(): number {
    return this.viewport?.scrollTop ?? 0;
  }
  override set scrollTop(value: number) {
    this.scrollTo({ top: value, behavior: 'instant' });
  }
  override get scrollLeft(): number {
    return Math.abs(this.viewport?.scrollLeft ?? 0);
  }
  override set scrollLeft(value: number) {
    this.scrollTo({ left: value, behavior: 'instant' });
  }

  override scrollTo(
    options?: WarScrollAreaScrollOptions | number,
    y?: number,
  ): void {
    const viewport = this.viewport;
    if (!viewport || this.locked) return;
    const target =
      typeof options === 'number' ? { left: options, top: y } : (options ?? {});
    const state = this.getScrollState();
    const clamp = (value: number, max: number) =>
      Math.max(0, max ? Math.min(value, max) : value);
    const top =
      target.top === undefined ? state.top : clamp(target.top, state.maxTop);
    const left =
      target.left === undefined
        ? state.left
        : clamp(target.left, state.maxLeft);
    const sign = this.direction === 'rtl' ? -1 : 1;
    const wanted = target.behavior ?? (this.smooth ? 'smooth' : 'instant');
    const behavior = this.reducedMotion ? 'instant' : wanted;
    const view = this.ownerDocument.defaultView!;
    view.cancelAnimationFrame(this.animation);
    const apply = (t: number, l: number) => {
      viewport.scrollTop = t;
      viewport.scrollLeft = l * sign;
    };
    if (behavior === 'smooth' && this.duration > 0) {
      let start: number | undefined;
      const step = (time: number) => {
        start ??= time;
        const part = Math.min(1, (time - start) / this.duration);
        const k = EASINGS[this.easing](part);
        apply(
          state.top + (top - state.top) * k,
          state.left + (left - state.left) * k,
        );
        if (part < 1) this.animation = view.requestAnimationFrame(step);
      };
      this.animation = view.requestAnimationFrame(step);
    } else if (behavior === 'smooth' && viewport.scrollTo) {
      viewport.scrollTo({ top, left: left * sign, behavior: 'smooth' });
    } else {
      apply(top, left);
      this.schedule();
    }
  }

  override scrollBy(
    options?: WarScrollAreaScrollOptions | number,
    y?: number,
  ): void {
    const delta =
      typeof options === 'number' ? { left: options, top: y } : (options ?? {});
    const state = this.getScrollState();
    this.scrollTo({
      top: state.top + (delta.top ?? 0),
      left: state.left + (delta.left ?? 0),
      behavior: delta.behavior,
    });
  }

  scrollToElement(
    target: Element | string,
    options: WarScrollAreaElementOptions = {},
  ): boolean {
    const viewport = this.viewport;
    const node =
      typeof target === 'string' ? this.querySelector(target) : target;
    if (!viewport || !node) return false;
    const box = viewport.getBoundingClientRect();
    const rect = node.getBoundingClientRect();
    const state = this.getScrollState();
    const place = (
      align: string,
      before: number,
      size: number,
      room: number,
    ) =>
      align === 'center'
        ? before - (room - size) / 2
        : align === 'end'
          ? before - (room - size)
          : align === 'nearest'
            ? before < 0
              ? before
              : Math.max(0, before + size - room)
            : before;
    const rtl = this.direction === 'rtl';
    const inline = rtl ? box.right - rect.right : rect.left - box.left;
    const offset = options.offset ?? 0;
    this.scrollTo({
      top:
        state.top +
        place(
          options.block ?? 'start',
          rect.top - box.top,
          rect.height,
          box.height,
        ) -
        offset -
        this.insetTop,
      left:
        state.left +
        place(options.inline ?? 'nearest', inline, rect.width, box.width),
      behavior: options.behavior,
    });
    return true;
  }

  scrollToTop(): void {
    this.scrollTo({ top: 0 });
  }
  scrollToBottom(): void {
    this.scrollTo({ top: this.getMetrics().scrollHeight });
  }
  scrollToStart(): void {
    this.scrollTo(this.orientation === 'horizontal' ? { left: 0 } : { top: 0 });
  }
  scrollToEnd(): void {
    const metrics = this.getMetrics();
    this.setPinned(true);
    this.scrollTo(
      this.orientation === 'horizontal'
        ? { left: metrics.scrollWidth }
        : { top: metrics.scrollHeight },
    );
  }

  saveScrollState(): { top: number; left: number } {
    const { top, left } = this.getScrollState();
    return { top, left };
  }

  restoreScrollState(state: { top?: number; left?: number }): void {
    this.scrollTo({ ...state, behavior: 'instant' });
  }

  private get storage(): Storage | undefined {
    try {
      const view = this.ownerDocument.defaultView;
      return this.persistStorage === 'local'
        ? view?.localStorage
        : view?.sessionStorage;
    } catch {
      return undefined;
    }
  }

  /** Applies the position saved under `persistKey`. */
  restoreScroll(): boolean {
    const raw = this.storage?.getItem(`war-scroll-area:${this.persistKey}`);
    if (!raw) return false;
    try {
      this.restoreScrollState(JSON.parse(raw) as { top: number });
      return true;
    } catch {
      return false;
    }
  }

  setVirtualSize(size: number): void {
    this.virtualSize = size;
  }

  lockScroll(): void {
    this.locked = true;
  }
  unlockScroll(): void {
    this.locked = false;
  }

  completeRefresh(): void {
    this.refreshing = false;
    this.pull = '';
    this.shift(0);
  }

  zoomTo(zoom: number, origin?: { x: number; y: number }): void {
    const next = Math.min(4, Math.max(0.25, zoom));
    const viewport = this.viewport;
    const previous = this.zoom;
    if (!viewport || next === previous) return;
    const point =
      origin ??
      (this.zoomOrigin === 'start'
        ? { x: 0, y: 0 }
        : { x: viewport.clientWidth / 2, y: viewport.clientHeight / 2 });
    const top = (viewport.scrollTop + point.y) * (next / previous) - point.y;
    const left =
      (Math.abs(viewport.scrollLeft) + point.x) * (next / previous) - point.x;
    this.zoom = next;
    void this.updateComplete.then(() =>
      this.scrollTo({ top, left, behavior: 'instant' }),
    );
  }

  startAutoScroll(x = 0, y = this.autoScrollSpeed): void {
    this.autoDelta = { x, y };
    const view = this.ownerDocument.defaultView;
    if (this.auto || !view) return;
    const step = () => {
      this.scrollBy({
        left: this.autoDelta.x,
        top: this.autoDelta.y,
        behavior: 'instant',
      });
      this.auto = view.requestAnimationFrame(step);
    };
    this.auto = view.requestAnimationFrame(step);
  }

  stopAutoScroll(): void {
    this.ownerDocument.defaultView?.cancelAnimationFrame(this.auto);
    this.auto = 0;
  }

  /** Sends a polite message to screen readers. */
  announce(message: string): void {
    this.announcement = message;
  }

  /* ---------- events ---------- */

  private setPinned(pinned: boolean): void {
    if (pinned === this.pinnedState) return;
    this.pinnedState = pinned;
    this.emit('pin-change', { pinned });
  }

  private setActivity(): void {
    const next = this.dragging
      ? 'dragging'
      : this.scrolling
        ? 'scrolling'
        : this.hovering
          ? 'hover'
          : 'idle';
    this.toggleAttribute('data-scrolling', this.scrolling);
    this.toggleAttribute('data-hover', this.hovering);
    if (next === this.activity) return;
    this.activity = next;
    this.dataset['state'] = next;
    this.emit('state-change', { state: next });
  }

  private readonly onScroll = () => {
    this.scrolling = true;
    this.setActivity();
    const state = this.getScrollState();
    this.setPinned(state.atBottom);
    this.recalculate();
    const now = Date.now();
    if (now - this.emittedAt >= this.throttle) {
      this.emittedAt = now;
      this.emit<WarScrollAreaScrollState>('scroll', state);
    }
    this.checkEdges(state);
    if (this.virtualSize)
      this.emit('viewport-change', {
        top: state.top,
        height: this.getMetrics().clientHeight,
      });
    if (this.tip) this.tip = this.tipText(state);
    clearTimeout(this.endTimer);
    this.endTimer = setTimeout(
      () => this.onScrollEnd(),
      Math.max(this.autoHideDelay, 0),
    );
  };

  private onScrollEnd(): void {
    this.scrolling = false;
    this.setActivity();
    const state = this.getScrollState();
    this.recalculate();
    this.emit<WarScrollAreaScrollState>('scroll-end', state);
    if (this.persistKey)
      this.storage?.setItem(
        `war-scroll-area:${this.persistKey}`,
        JSON.stringify({ top: state.top, left: state.left }),
      );
    if (this.snap !== 'none') {
      const horizontal = this.orientation === 'horizontal';
      const box = this.viewport!.getBoundingClientRect();
      const distances = this.items().map((item) => {
        const rect = item.getBoundingClientRect();
        return Math.abs(horizontal ? rect.left - box.left : rect.top - box.top);
      });
      const index = distances.indexOf(Math.min(...distances));
      if (index !== this.snapped) {
        this.snapped = index;
        this.emit('snap-change', { index });
      }
    }
    if (this.announceBoundaries && !state.atTop && !state.atBottom) {
      const items = this.itemSelector ? this.items() : [];
      this.announce(
        items.length
          ? this.text.position
              .replace(
                '{item}',
                this.formatNumber(
                  Math.round(state.progressY * (items.length - 1)) + 1,
                ),
              )
              .replace('{count}', this.formatNumber(items.length))
          : this.text.progress.replace(
              '{percent}',
              this.formatNumber(state.progressY, { style: 'percent' }),
            ),
      );
    }
  }

  private checkEdges(state: WarScrollAreaScrollState): void {
    const near = this.reachEndThreshold;
    const edges = {
      top: state.top <= 1,
      bottom: state.maxTop > 0 && state.top >= state.maxTop - near,
      start: state.left <= 1,
      end: state.maxLeft > 0 && state.left >= state.maxLeft - near,
    };
    const horizontal = this.orientation === 'horizontal';
    for (const edge of horizontal
      ? (['start', 'end'] as const)
      : (['top', 'bottom'] as const)) {
      if (edges[edge] && !this.lastEdges[edge]) {
        const end = edge === 'bottom' || edge === 'end';
        this.emit<WarScrollAreaEdgeDetail>(end ? 'reach-end' : 'reach-start', {
          edge,
        });
        if (this.announceBoundaries) this.announce(this.text[edge]);
      }
    }
    this.lastEdges = edges;
    const size = horizontal
      ? this.getMetrics().scrollWidth
      : this.getMetrics().scrollHeight;
    const remaining = horizontal
      ? state.maxLeft - state.left
      : state.maxTop - state.top;
    if (
      this.loadThreshold > 0 &&
      !this.loading &&
      !this.exhausted &&
      remaining <= this.loadThreshold &&
      size !== this.loadedAt
    ) {
      this.loadedAt = size;
      this.emit<WarScrollAreaEdgeDetail>('load-more', {
        edge: horizontal ? 'end' : 'bottom',
      });
    }
  }

  private showEdge(edge: WarScrollAreaEdge): void {
    this.emit('overscroll-change', { edge, active: true });
    if (this.edgeFeedback !== 'none') {
      this.emit<WarScrollAreaEdgeDetail>('edge-feedback', { edge });
      if (this.edgeFeedback === 'glow') this.glow = edge;
      else if (!this.reducedMotion) this.shift(edge === 'top' ? 16 : -16);
    }
    clearTimeout(this.glowTimer);
    this.glowTimer = setTimeout(() => {
      this.glow = '';
      if (!this.refreshing) this.shift(0);
      this.emit('overscroll-change', { edge, active: false });
    }, 300);
  }

  private shift(pixels: number): void {
    const content =
      this.renderRoot.querySelector<HTMLElement>('[part~="content"]');
    content?.style.setProperty('transition', pixels ? '' : 'transform 200ms');
    content?.style.setProperty(
      'transform',
      pixels ? `translateY(${pixels}px)` : 'none',
    );
  }

  private readonly onWheel = (event: WheelEvent) => {
    const cancel = () => {
      if (!this.wheelPassive) event.preventDefault();
    };
    if (this.locked) return cancel();
    if (this.zoomable && (event.ctrlKey || event.metaKey)) {
      cancel();
      const box = this.viewport!.getBoundingClientRect();
      this.zoomTo(
        this.zoom * (event.deltaY < 0 ? 1.1 : 1 / 1.1),
        this.zoomOrigin === 'pointer'
          ? { x: event.clientX - box.left, y: event.clientY - box.top }
          : undefined,
      );
      return;
    }
    const unit = event.deltaMode === 1 ? 16 : 1;
    let x = event.deltaX * unit;
    let y = event.deltaY * unit;
    const sideways =
      (this.wheelToHorizontal && this.orientation === 'horizontal') ||
      (event.shiftKey && this.shiftWheelHorizontal);
    if (sideways && !x) {
      // A vertical wheel moves forward along the reading direction.
      x = y;
      y = 0;
    } else if (this.direction === 'rtl') x = -x;
    const state = this.getScrollState();
    const axis = Math.abs(x) > Math.abs(y) ? 'x' : 'y';
    const delta = axis === 'x' ? x : y;
    const max = axis === 'x' ? state.maxLeft : state.maxTop;
    const at = axis === 'x' ? state.left : state.top;
    const edge: WarScrollAreaEdge | undefined =
      delta < 0 && at <= 0
        ? axis === 'x'
          ? 'start'
          : 'top'
        : delta > 0 && at >= max - 1
          ? axis === 'x'
            ? 'end'
            : 'bottom'
          : undefined;
    if (edge && max > 0) {
      this.showEdge(edge);
      const applies = this.chainAxis === 'both' || this.chainAxis === axis;
      this.chainSince ||= Date.now();
      if (
        applies &&
        (this.chain === 'none' ||
          Date.now() - this.chainSince < this.chainDelay)
      )
        return cancel();
      this.emit<WarScrollAreaEdgeDetail>('scroll-chain', { edge });
      return;
    }
    this.chainSince = 0;
    if (max > 0 && (this.wheelSpeed !== 1 || sideways) && !this.wheelPassive) {
      event.preventDefault();
      this.scrollBy({
        left: x * this.wheelSpeed,
        top: y * this.wheelSpeed,
        behavior: 'instant',
      });
    }
  };

  private readonly onKeyDown = (event: KeyboardEvent) => {
    if (!this.keyboard || event.target !== this.viewport) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    let command = this.keymap?.[event.key] ?? KEYS[event.key];
    if (!command) return;
    if (event.key === ' ' && event.shiftKey) command = 'page-up';
    if (this.direction === 'rtl' && !this.keymap?.[event.key]) {
      if (command === 'start') command = 'end';
      else if (command === 'end') command = 'start';
    }
    event.preventDefault();
    this.run(command);
    this.emit('key-scroll', { command });
  };

  private run(command: WarScrollAreaCommand): void {
    const metrics = this.getMetrics();
    const horizontal = this.orientation === 'horizontal';
    const page =
      (horizontal ? metrics.clientWidth : metrics.clientHeight) *
      this.pageStepRatio;
    const along = (value: number) =>
      this.scrollBy(horizontal ? { left: value } : { top: value });
    if (command === 'up') this.scrollBy({ top: -this.keyStep });
    else if (command === 'down') this.scrollBy({ top: this.keyStep });
    else if (command === 'start') this.scrollBy({ left: -this.keyStep });
    else if (command === 'end') this.scrollBy({ left: this.keyStep });
    else if (command === 'page-up') along(-page);
    else if (command === 'page-down') along(page);
    else if (command === 'top') this.scrollToStart();
    else this.scrollToEnd();
  }

  private readonly onClick = (event: MouseEvent) => {
    if (!this.hashScroll) return;
    const link = event
      .composedPath()
      .find(
        (node): node is HTMLAnchorElement =>
          node instanceof this.ownerDocument.defaultView!.HTMLAnchorElement,
      );
    const hash = link?.getAttribute('href');
    if (hash?.startsWith('#') && this.followHash(hash)) event.preventDefault();
  };

  private followHash(hash: string): boolean {
    if (!this.hashScroll || hash.length < 2) return false;
    const id = decodeURIComponent(hash.slice(1));
    const node = [...this.querySelectorAll('[id]')].find((n) => n.id === id);
    return node
      ? this.scrollToElement(node, { offset: this.anchorOffset })
      : false;
  }

  private tipText(state: WarScrollAreaScrollState): string {
    return (
      this.formatTooltip?.(state.progressY, state) ??
      this.formatNumber(state.progressY, { style: 'percent' })
    );
  }

  private readonly onThumbDown = (event: PointerEvent) => {
    if (event.button > 0 || this.locked || this.dragging) return;
    event.preventDefault();
    event.stopPropagation();
    const thumb = event.currentTarget as HTMLElement;
    const axis = thumb.dataset['axis'] as WarScrollAreaAxis;
    capture(thumb, event.pointerId);
    thumb.toggleAttribute('data-dragging', true);
    this.toggleAttribute('data-war-dragging', true);
    this.dragging = axis;
    this.setActivity();
    const point = (e: PointerEvent) => (axis === 'y' ? e.clientY : e.clientX);
    this.controller?.startDrag(axis, point(event));
    if (this.showPositionTooltip)
      this.tip = this.tipText(this.getScrollState());
    this.emit('thumb-drag-start', { axis });
    const move = (e: PointerEvent) => {
      if (e.pointerId !== event.pointerId) return;
      this.controller?.moveDrag(point(e));
      this.emit('thumb-drag', { axis });
    };
    const end = (e: PointerEvent) => {
      if (e.pointerId !== event.pointerId) return;
      thumb.removeEventListener('pointermove', move);
      thumb.removeEventListener('pointerup', end);
      thumb.removeEventListener('pointercancel', end);
      thumb.removeEventListener('lostpointercapture', end);
      thumb.removeAttribute('data-dragging');
      this.removeAttribute('data-war-dragging');
      this.controller?.endDrag();
      this.dragging = null;
      this.tip = '';
      this.setActivity();
      this.emit('thumb-drag-end', { axis });
    };
    thumb.addEventListener('pointermove', move);
    thumb.addEventListener('pointerup', end);
    thumb.addEventListener('pointercancel', end);
    thumb.addEventListener('lostpointercapture', end);
  };

  private repeat(step: () => boolean): void {
    this.stopRepeat();
    if (!step()) return;
    const again = (delay: number) => {
      this.repeatTimer = setTimeout(() => {
        if (step()) again(60);
      }, delay);
    };
    again(this.arrowRepeatDelay);
    this.ownerDocument.addEventListener('pointerup', this.stopRepeat, {
      once: true,
    });
  }

  private readonly stopRepeat = () => clearTimeout(this.repeatTimer);

  private readonly onTrackDown = (event: PointerEvent) => {
    const track = event.currentTarget as HTMLElement;
    if (event.target !== track || event.button > 0) return;
    event.preventDefault();
    const axis = track.dataset['axis'] as WarScrollAreaAxis;
    const y = axis === 'y';
    const box = track.getBoundingClientRect();
    const pointer = y
      ? event.clientY - box.top
      : this.direction === 'rtl'
        ? box.right - event.clientX
        : event.clientX - box.left;
    const metrics = this.getMetrics();
    const data = {
      viewport: y ? metrics.clientHeight : metrics.clientWidth,
      content: y ? metrics.scrollHeight : metrics.scrollWidth,
      offset: 0,
      track: this.trackLength(axis),
      minSize: this.minThumbSize,
      maxSize: this.maxThumbSize,
    };
    const to = (offset: number) =>
      this.scrollTo(y ? { top: offset } : { left: offset });
    const thumb = () => {
      const state = this.getScrollState();
      return thumbGeometry({ ...data, offset: y ? state.top : state.left });
    };
    if (this.trackClick === 'jump') {
      const { size } = thumb();
      to(offsetFromThumb(pointer - size / 2, data, size));
      return;
    }
    const page = data.viewport - this.pageOverlap;
    const direction = pointer < thumb().position ? -1 : 1;
    this.repeat(() => {
      const { position, size } = thumb();
      if (direction < 0 ? pointer >= position : pointer <= position + size)
        return false;
      this.scrollBy(y ? { top: direction * page } : { left: direction * page });
      return true;
    });
  };

  private arrow(axis: WarScrollAreaAxis, direction: number, label: string) {
    const step = () => {
      this.scrollBy(
        axis === 'y'
          ? { top: direction * this.arrowStep }
          : { left: direction * this.arrowStep },
      );
      return true;
    };
    const glyph =
      axis === 'y'
        ? direction < 0
          ? '▲'
          : '▼'
        : direction * (this.direction === 'rtl' ? -1 : 1) < 0
          ? '◀'
          : '▶';
    return html`<button
      type="button"
      part="arrow"
      tabindex="-1"
      aria-label=${label}
      @pointerdown=${(e: PointerEvent) => {
        e.preventDefault();
        this.repeat(step);
      }}
      @click=${(e: MouseEvent) => {
        if (!e.detail) step();
      }}
    >
      ${glyph}
    </button>`;
  }

  /* drag to scroll, custom momentum, pull to refresh, auto-scroll */

  private readonly onPointerDown = (event: PointerEvent) => {
    this.ownerDocument.defaultView?.cancelAnimationFrame(this.inertia);
    if (event.button > 0 || this.locked) return;
    const touch = event.pointerType === 'touch';
    const drag =
      (this.dragToScroll && !touch) || (touch && this.momentum !== 'native');
    const pull =
      this.pullToRefresh && !this.refreshing && this.getScrollState().atTop;
    if (!drag && !pull) return;
    this.gesture = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      vx: 0,
      vy: 0,
      moved: false,
      pull,
    };
  };

  private readonly onPointerMove = (event: PointerEvent) => {
    if (this.autoScrollOnDrag && event.buttons) this.edgeScroll(event);
    const g = this.gesture;
    if (!g || event.pointerId !== g.id) return;
    const dy = event.clientY - g.y;
    if (!g.moved && Math.hypot(event.clientX - g.x, dy) < this.dragThreshold)
      return;
    if (!g.moved) capture(event.currentTarget as HTMLElement, event.pointerId);
    g.moved = true;
    if (g.pull && dy > 0) {
      event.preventDefault();
      this.shift(Math.min(dy, this.pullThreshold * 1.5));
      this.pull = dy >= this.pullThreshold ? this.text.release : this.text.pull;
      return;
    }
    g.vx = g.lastX - event.clientX;
    g.vy = g.lastY - event.clientY;
    g.lastX = event.clientX;
    g.lastY = event.clientY;
    const sign = this.direction === 'rtl' ? -1 : 1;
    this.scrollBy({ left: g.vx * sign, top: g.vy, behavior: 'instant' });
  };

  private readonly onPointerUp = (event: PointerEvent) => {
    this.stopAutoScroll();
    const g = this.gesture;
    if (!g || event.pointerId !== g.id) return;
    this.gesture = undefined;
    if (!g.moved) return;
    if (g.pull && event.clientY - g.y > 0) {
      if (event.clientY - g.y >= this.pullThreshold) {
        this.refreshing = true;
        this.pull = this.text.refreshing;
        this.shift(this.pullThreshold / 2);
        this.emit('refresh', null);
      } else this.completeRefresh();
      return;
    }
    if (this.momentum === 'none' || this.reducedMotion) return;
    const view = this.ownerDocument.defaultView!;
    const sign = this.direction === 'rtl' ? -1 : 1;
    let { vx, vy } = g;
    const step = () => {
      vx *= this.friction;
      vy *= this.friction;
      if (Math.abs(vx) < 0.5 && Math.abs(vy) < 0.5) return;
      this.scrollBy({ left: vx * sign, top: vy, behavior: 'instant' });
      this.inertia = view.requestAnimationFrame(step);
    };
    this.inertia = view.requestAnimationFrame(step);
  };

  private edgeScroll(event: { clientX: number; clientY: number }): void {
    const box = this.viewport!.getBoundingClientRect();
    const zone = this.autoScrollZone;
    const speed = this.autoScrollSpeed;
    const along = (at: number, start: number, end: number) =>
      at < start + zone ? -speed : at > end - zone ? speed : 0;
    const x =
      this.orientation === 'vertical'
        ? 0
        : along(event.clientX, box.left, box.right) *
          (this.direction === 'rtl' ? -1 : 1);
    const y =
      this.orientation === 'horizontal'
        ? 0
        : along(event.clientY, box.top, box.bottom);
    if (x || y) this.startAutoScroll(x, y);
    else this.stopAutoScroll();
  }

  private readonly onDragOver = (event: DragEvent) => {
    if (this.autoScrollOnDrag) this.edgeScroll(event);
  };

  private readonly onDragStop = () => this.stopAutoScroll();

  private diagnose(): void {
    const state = this.getScrollState();
    if (this.hasOverflow && !this.label && !this.labelledby)
      devWarn(
        'war-scroll-area',
        'a focusable scroll region needs `label` or `labelledby`.',
      );
    const sized =
      this.height !== undefined ||
      this.maxHeight !== undefined ||
      this.fill ||
      this.style.height ||
      this.style.blockSize;
    if (
      !sized &&
      this.orientation === 'vertical' &&
      !state.overflowY &&
      this.getMetrics().clientHeight > 2000
    )
      devWarn(
        'war-scroll-area',
        'no height limit: set `height`, `maxHeight` or `fill`, or it never scrolls.',
      );
    if (!['vertical', 'horizontal', 'both'].includes(this.orientation))
      devWarn('war-scroll-area', `invalid orientation "${this.orientation}".`);
  }

  private bar(axis: WarScrollAreaAxis) {
    const y = axis === 'y';
    const t = this.text;
    const a11y = this.accessibleScrollbars;
    return html`<div
      part="scrollbar scrollbar-${axis}"
      role=${a11y ? 'scrollbar' : nothing}
      aria-hidden=${a11y ? nothing : 'true'}
      aria-orientation=${a11y ? (y ? 'vertical' : 'horizontal') : nothing}
      aria-controls=${a11y ? this.uid : nothing}
      aria-label=${
        a11y ? (y ? t.scrollbarVertical : t.scrollbarHorizontal) : nothing
      }
      aria-valuemin=${a11y ? '0' : nothing}
      aria-valuemax=${a11y ? '100' : nothing}
      hidden
    >
      ${this.arrows ? this.arrow(axis, -1, y ? t.up : t.backward) : nothing}
      <div
        part="track track-${axis}"
        data-axis=${axis}
        @pointerdown=${this.onTrackDown}
      >
        <div
          part="thumb thumb-${axis}"
          data-axis=${axis}
          @pointerdown=${this.onThumbDown}
        ></div>
        ${
          y
            ? (this.markers ?? []).map(
                (marker) =>
                  html`<button
                    type="button"
                    part="marker"
                    tabindex="-1"
                    data-at=${marker.at}
                    data-color=${marker.color ?? ''}
                    title=${marker.label ?? t.marker}
                    aria-label=${marker.label ?? t.marker}
                    @click=${() => {
                      this.scrollTo({
                        top:
                          marker.at <= 1
                            ? marker.at * this.getMetrics().scrollHeight
                            : marker.at,
                      });
                      this.emit<WarScrollAreaMarker>('marker-click', marker);
                    }}
                  ></button>`,
              )
            : nothing
        }
      </div>
      ${this.arrows ? this.arrow(axis, 1, y ? t.down : t.forward) : nothing}
    </div>`;
  }

  protected override render() {
    const label = this.label || (this.labelledby ? '' : this.text.region);
    const labelled = this.labelledby
      ? (this.getRootNode() as Document | ShadowRoot).getElementById?.(
          this.labelledby,
        )?.textContent
      : '';
    return html`<div part="base">
        <slot name="sticky-start" part="sticky-start"></slot>
        <div
          part="area"
          @pointerenter=${() => {
            this.hovering = true;
            this.setActivity();
            this.recalculate();
          }}
          @pointerleave=${() => {
            this.hovering = false;
            this.stopAutoScroll();
            this.setActivity();
            this.recalculate();
          }}
        >
          <div
            part="viewport"
            id=${this.uid}
            role="region"
            aria-label=${this.isolate(labelled?.trim() || label)}
            @scroll=${this.onScroll}
            @keydown=${this.onKeyDown}
            @click=${this.onClick}
            @pointerdown=${this.onPointerDown}
            @pointermove=${this.onPointerMove}
            @pointerup=${this.onPointerUp}
            @pointercancel=${this.onPointerUp}
            @dragover=${this.onDragOver}
            @drop=${this.onDragStop}
            @dragend=${this.onDragStop}
          >
            <div part="content">
              <div part="spacer">
                <slot @slotchange=${() => this.schedule(true)}></slot>
              </div>
            </div>
          </div>
          ${['top', 'bottom', 'start', 'end'].map(
            (edge) => html`<div part="edge edge-${edge}"></div>`,
          )}
          ${this.bar('y')}${this.bar('x')}
          ${this.corner ? html`<div part="corner" hidden></div>` : nothing}
          ${
            this.glow
              ? html`<div part="glow" data-edge=${this.glow}></div>`
              : nothing
          }
          ${
            this.pull || this.refreshing
              ? html`<div part="pull" role="status">
                  ${this.pull || this.text.refreshing}
                </div>`
              : nothing
          }
          ${this.tip ? html`<div part="tooltip">${this.tip}</div>` : nothing}
          ${
            this.loading
              ? html`<div part="pull" role="status">${this.text.loading}</div>`
              : nothing
          }
        </div>
        <slot name="sticky-end" part="sticky-end"></slot>
      </div>
      <div class="sr" role="status" aria-live="polite">
        ${
          this.isolateBidi
            ? html`<bdi>${this.announcement}</bdi>`
            : this.announcement
        }
      </div>`;
  }
}

defineWarElement('scroll-area', WarScrollArea);

/** Registers a scoped copy of the element under another tag name. */
export function defineWarScrollArea(
  tagName: string,
  registry: CustomElementRegistry = customElements,
): string {
  if (!registry.get(tagName))
    registry.define(tagName, class extends WarScrollArea {});
  return tagName;
}

declare global {
  interface HTMLElementTagNameMap {
    'war-scroll-area': WarScrollArea;
  }
}
