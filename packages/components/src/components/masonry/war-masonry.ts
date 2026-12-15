import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import {
  pack,
  resolveTracks,
  type WarMasonryPackItem,
  type WarMasonryPackReply,
  type WarMasonryPackOptions,
  type WarMasonryWorkerLike,
} from './masonry-pack.js';
import { masonryStyles } from './masonry-styles.js';
import {
  detectScriptLanguage,
  getMasonryPreset,
  isRtlLanguage,
  migrateMasonryTokens,
  springEasing,
  type WarMasonryTokenMigration,
} from './masonry-extras.js';
import { en as masonryMessages } from '@warlockcode/warui-core/i18n/messages/masonry';
import { registerMessages } from '../../base/messages.js';

registerMessages('masonry', 'en', masonryMessages);

const groups = new Map<string, Set<WarMasonry>>();

export interface WarMasonryItemData {
  id: string | number;
  title?: string;
  body?: string;
  /** Fixed height in pixels; otherwise the content decides. */
  height?: number;
  group?: string;
  span?: number;
  /** Explicit first track, zero based. */
  column?: number;
  order?: number;
  aspectRatio?: number;
  /** Shown but not confirmed yet. */
  pending?: boolean;
  [field: string]: unknown;
}

export interface WarMasonryGeometry {
  key: string;
  x: number;
  y: number;
  width: number;
  height: number;
  column: number;
  span: number;
}

export interface WarMasonrySnapshot {
  order: string[];
  filter: string;
  sortBy: string;
}

type Animatable = HTMLElement & {
  animate?: (
    keyframes: Keyframe[],
    options: KeyframeAnimationOptions,
  ) => Animation;
};

/** Another masonry instance this one mirrors scroll/layout with. */
export type WarMasonryPeer = WarMasonry;

/**
 * @tag war-masonry
 *
 * Packs items of different heights into columns without gaps. Children are
 * items; `items` adds data driven items after them. Items accept `data-span`,
 * `data-column`, `data-order`, `data-group`, `data-key`,
 * `data-aspect-ratio` and `data-priority`.
 *
 * @fires war-layout - The layout was computed.
 * @fires war-items-change - Items were added, removed or changed.
 * @fires war-item-resize - An item changed height.
 * @fires war-reorder - An item moved to a new place.
 * @fires war-item-visible - An item entered the viewport.
 * @fires war-item-hidden - An item left the viewport.
 * @fires war-animation-start - Items start moving.
 * @fires war-animation-end - Items stopped moving.
 * @fires war-animation-cancel - Moving items were cancelled.
 * @csspart base
 * @csspart container
 * @csspart item
 * @csspart empty
 * @slot - The items.
 * @slot empty - Content of the empty state.
 * @cssprop --war-masonry-item-bg - Item background.
 * @cssprop --war-masonry-item-shadow - Item shadow.
 * @cssprop --war-masonry-duration - Duration of the moves.
 * @cssprop --war-masonry-easing - Easing of the moves.
 */
export class WarMasonry extends WarKitElement {
  static readonly suffix = 'masonry';

  static override styles = [WarKitElement.styles as never, masonryStyles];

  static override properties = {
    ...WarKitElement.properties,
    columns: { type: Number },
    breakpoints: { type: Object },
    minColumnWidth: { type: Number, attribute: 'min-column-width' },
    maxColumnWidth: { type: Number, attribute: 'max-column-width' },
    maxColumns: { type: Number, attribute: 'max-columns' },
    gap: { type: Number },
    columnGap: { attribute: 'column-gap' },
    rowGap: { attribute: 'row-gap' },
    fluidGap: { type: Boolean, attribute: 'fluid-gap' },
    gapMin: { type: Number, attribute: 'gap-min' },
    gapMax: { type: Number, attribute: 'gap-max' },
    orientation: { reflect: true },
    height: { type: Number },
    preserveOrder: { type: Boolean, attribute: 'preserve-order' },
    tolerance: { type: Number },
    packSeed: { type: Number, attribute: 'pack-seed' },
    items: { type: Array },
    itemKey: { attribute: 'item-key' },
    renderItem: { attribute: false },
    itemRole: { attribute: 'item-role' },
    animated: { type: Boolean, reflect: true },
    animationDuration: { type: Number, attribute: 'animation-duration' },
    animationEasing: { attribute: 'animation-easing' },
    enterAnimation: { attribute: 'enter-animation' },
    stagger: { type: Number },
    staggerFrom: { attribute: 'stagger-from' },
    filter: {},
    filterPredicate: { attribute: false },
    sortBy: { attribute: 'sort-by' },
    sortDirection: { attribute: 'sort-direction' },
    reorderable: { type: Boolean },
    keyboardNavigation: {
      type: Boolean,
      attribute: 'keyboard-navigation',
    },
    reorderInstructions: { attribute: 'reorder-instructions' },
    visibilityThreshold: { type: Number, attribute: 'visibility-threshold' },
    observeResize: { type: Boolean, attribute: 'observe-resize' },
    breakpointSource: { attribute: 'breakpoint-source' },
    removalStrategy: { attribute: 'removal-strategy' },
    virtual: { type: Boolean },
    overscan: { type: Number },
    estimateSize: { type: Number, attribute: 'estimate-size' },
    renderBudget: { type: Number, attribute: 'render-budget' },
    columnsPortrait: { type: Number, attribute: 'columns-portrait' },
    columnsLandscape: { type: Number, attribute: 'columns-landscape' },
    collapseBelow: { type: Number, attribute: 'collapse-below' },
    overflowMode: { attribute: 'overflow-mode' },
    safeArea: { type: Boolean, attribute: 'safe-area', reflect: true },
    safeAreaPadding: { type: Number, attribute: 'safe-area-padding' },
    printColumns: { type: Number, attribute: 'print-columns' },
    printTokens: { attribute: false },
    dataSaver: { attribute: 'data-saver' },
    preferReducedData: { type: Boolean, attribute: 'prefer-reduced-data' },
    useVisualViewport: { type: Boolean, attribute: 'use-visual-viewport' },
    snapToPixels: { type: Boolean, attribute: 'snap-to-pixels' },
    noJsFallback: { type: Boolean, attribute: 'no-js-fallback', reflect: true },
    ssrColumns: { type: Number, attribute: 'ssr-columns', reflect: true },
    preset: { attribute: 'preset' },
    spring: { type: Boolean },
    stiffness: { type: Number },
    damping: { type: Number },
    mass: { type: Number },
    motionFromTokens: { type: Boolean, attribute: 'motion-from-tokens' },
    performanceBudget: { type: Number, attribute: 'performance-budget' },
    scrollAnimation: { attribute: 'scroll-animation', reflect: true },
    animationGroup: { attribute: 'animation-group' },
    syncWith: { attribute: false },
    viewTransition: { type: Boolean, attribute: 'view-transition' },
    viewTransitionName: { attribute: 'view-transition-name' },
    sharedElement: { type: Boolean, attribute: 'shared-element' },
    followPointer: { type: Boolean, attribute: 'follow-pointer' },
    dragElasticity: { type: Number, attribute: 'drag-elasticity' },
    skipLink: { type: Boolean, attribute: 'skip-link' },
    skipLinkLabel: { attribute: 'skip-link-label' },
    tokenMap: { attribute: false },
    reserveFormatSpace: { type: Boolean, attribute: 'reserve-format-space' },
    sampleValue: { attribute: 'sample-value' },
    logicalIcons: { type: Boolean, attribute: 'logical-icons', reflect: true },
    itemDir: { attribute: 'item-dir' },
    detectLanguage: { type: Boolean, attribute: 'detect-language' },
    itemLang: { attribute: 'item-lang' },
    deferDuringComposition: {
      type: Boolean,
      attribute: 'defer-during-composition',
    },
    culturalPacking: { type: Boolean, attribute: 'cultural-packing' },
    packPreference: { attribute: 'pack-preference' },
    scheduler: {},
    useWorker: { type: Boolean, attribute: 'use-worker' },
    packerWorker: { attribute: false },
    announceChanges: { type: Boolean, attribute: 'announce-changes' },
  };

  declare columns: number;
  declare breakpoints: Record<string, number> | null;
  declare minColumnWidth: number;
  declare maxColumnWidth: number;
  declare maxColumns: number;
  declare gap: number;
  declare columnGap: string;
  declare rowGap: string;
  declare fluidGap: boolean;
  declare gapMin: number;
  declare gapMax: number;
  declare orientation: 'vertical' | 'horizontal';
  declare height: number;
  declare preserveOrder: boolean;
  declare tolerance: number;
  declare packSeed: number;
  declare items: WarMasonryItemData[];
  declare itemKey: string;
  declare renderItem: ((item: WarMasonryItemData) => unknown) | null;
  declare itemRole: string;
  declare animated: boolean;
  declare animationDuration: number;
  declare animationEasing: string;
  declare enterAnimation: 'none' | 'fade' | 'scale';
  declare stagger: number;
  declare staggerFrom: 'start' | 'end' | 'center';
  declare filter: string;
  declare filterPredicate:
    ((element: HTMLElement, index: number) => boolean) | null;
  declare sortBy: string;
  declare sortDirection: 'asc' | 'desc';
  declare reorderable: boolean;
  declare keyboardNavigation: boolean;
  declare reorderInstructions: string;
  declare visibilityThreshold: number;
  declare observeResize: boolean;
  declare breakpointSource: 'container' | 'viewport';
  declare announceChanges: boolean;
  declare removalStrategy: 'instant' | 'fade' | 'collapse';
  declare virtual: boolean;
  declare overscan: number;
  declare estimateSize: number;
  declare renderBudget: number;
  declare columnsPortrait: number;
  declare columnsLandscape: number;
  declare collapseBelow: number;
  declare overflowMode: 'hide' | 'show';
  declare safeArea: boolean;
  declare safeAreaPadding: number;
  declare printColumns: number;
  declare printTokens: Record<string, string> | null;
  declare dataSaver: 'auto' | 'on' | 'off';
  declare preferReducedData: boolean;
  declare useVisualViewport: boolean;
  declare snapToPixels: boolean;
  declare noJsFallback: boolean;
  declare ssrColumns: number;
  declare preset: string;
  declare spring: boolean;
  declare stiffness: number;
  declare damping: number;
  declare mass: number;
  declare motionFromTokens: boolean;
  declare performanceBudget: number;
  declare scrollAnimation: 'none' | 'reveal' | 'rise';
  declare animationGroup: string;
  declare syncWith: WarMasonryPeer | null;
  declare viewTransition: boolean;
  declare viewTransitionName: string;
  declare sharedElement: boolean;
  declare followPointer: boolean;
  declare dragElasticity: number;
  declare skipLink: boolean;
  declare skipLinkLabel: string;
  declare tokenMap: Record<string, string> | null;
  declare reserveFormatSpace: boolean;
  declare sampleValue: string;
  declare logicalIcons: boolean;
  declare itemDir: 'inherit' | 'auto';
  declare detectLanguage: boolean;
  declare itemLang: string;
  declare deferDuringComposition: boolean;
  declare culturalPacking: boolean;
  declare packPreference: 'auto' | 'ltr' | 'rtl';
  declare scheduler: 'frame' | 'idle' | 'microtask';
  /** Packs in a Web Worker; the main thread only applies the positions. */
  declare useWorker: boolean;
  /** Worker to pack in; the built-in one is started when this is empty. */
  declare packerWorker: WarMasonryWorkerLike | null;

  private lastWidth = 0;
  private lastSequence: HTMLElement[] = [];
  private printing = false;
  private degraded = false;
  private composing = false;
  private deferred = false;
  private syncing = false;
  private idleId = 0;
  private scrollFrame = 0;
  private windowRange = { start: 0, end: 0, realised: 0 };
  private printSaved = new Map<string, string>();

  /** How many times the layout was computed. */
  layoutCount = 0;

  private lengths: number[] = [];
  private job = 0;
  private ownWorker: WarMasonryWorkerLike | null = null;
  private workerLoading = false;
  private workerKey = '';
  private workerResult: {
    key: string;
    result: ReturnType<typeof pack>;
  } | null = null;
  private tracks = 1;
  private geometry = new Map<HTMLElement, WarMasonryGeometry>();
  private positions = new Map<HTMLElement, { x: number; y: number }>();
  private heights = new Map<HTMLElement, number>();
  private payload = new Map<HTMLElement, WarMasonryItemData>();
  private running: Animation[] = [];
  private frame = 0;
  private depth = 0;
  private pendingLayout = false;
  private active = 0;
  private grabbed: HTMLElement | null = null;
  private grabbedFrom = -1;
  private sizes: ResizeObserver | undefined;
  private mutations: MutationObserver | undefined;
  private visibility: IntersectionObserver | undefined;
  private shown = new Set<HTMLElement>();

  constructor() {
    super();
    this.columns = 3;
    this.breakpoints = null;
    this.minColumnWidth = 0;
    this.maxColumnWidth = 0;
    this.maxColumns = 0;
    this.gap = 16;
    this.columnGap = '';
    this.rowGap = '';
    this.fluidGap = false;
    this.gapMin = 8;
    this.gapMax = 32;
    this.orientation = 'vertical';
    this.height = 360;
    this.preserveOrder = false;
    this.tolerance = 0;
    this.packSeed = 0;
    this.items = [];
    this.itemKey = 'id';
    this.renderItem = null;
    this.itemRole = 'listitem';
    this.animated = false;
    this.animationDuration = 300;
    this.animationEasing = 'cubic-bezier(0.2, 0, 0, 1)';
    this.enterAnimation = 'fade';
    this.stagger = 0;
    this.staggerFrom = 'start';
    this.filter = '';
    this.filterPredicate = null;
    this.sortBy = '';
    this.sortDirection = 'asc';
    this.reorderable = false;
    this.keyboardNavigation = true;
    this.reorderInstructions = '';
    this.visibilityThreshold = 0.1;
    this.observeResize = true;
    this.breakpointSource = 'container';
    this.announceChanges = false;
    this.removalStrategy = 'instant';
    this.virtual = false;
    this.overscan = 300;
    this.estimateSize = 120;
    this.renderBudget = 0;
    this.columnsPortrait = 0;
    this.columnsLandscape = 0;
    this.collapseBelow = 0;
    this.overflowMode = 'hide';
    this.safeArea = false;
    this.safeAreaPadding = 0;
    this.printColumns = 0;
    this.printTokens = null;
    this.dataSaver = 'auto';
    this.preferReducedData = true;
    this.useVisualViewport = false;
    this.snapToPixels = false;
    this.noJsFallback = false;
    this.ssrColumns = 0;
    this.preset = '';
    this.spring = false;
    this.stiffness = 170;
    this.damping = 20;
    this.mass = 1;
    this.motionFromTokens = false;
    this.performanceBudget = 0;
    this.scrollAnimation = 'none';
    this.animationGroup = '';
    this.syncWith = null;
    this.viewTransition = false;
    this.viewTransitionName = 'masonry';
    this.sharedElement = false;
    this.followPointer = true;
    this.dragElasticity = 1;
    this.skipLink = false;
    this.skipLinkLabel = 'Skip masonry';
    this.tokenMap = null;
    this.reserveFormatSpace = false;
    this.sampleValue = '';
    this.logicalIcons = false;
    this.itemDir = 'inherit';
    this.detectLanguage = false;
    this.itemLang = 'lang';
    this.deferDuringComposition = false;
    this.culturalPacking = false;
    this.packPreference = 'auto';
    this.scheduler = 'frame';
    this.useWorker = false;
    this.packerWorker = null;
  }

  // ----------------------------------------------------------- lifecycle

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('keydown', this.onKey);
    this.addEventListener('pointerdown', this.onPointerDown);
    this.addEventListener('focusin', this.onFocusIn);
    this.addEventListener('compositionstart', this.onCompose);
    this.addEventListener('compositionend', this.onCompose);
    globalThis.addEventListener?.('beforeprint', this.onPrint);
    globalThis.addEventListener?.('afterprint', this.onPrint);
    globalThis.addEventListener?.('resize', this.onWindow);
    globalThis.visualViewport?.addEventListener('resize', this.onWindow);
    globalThis.addEventListener?.('scroll', this.onScroll, {
      capture: true,
      passive: true,
    });
    if (this.animationGroup) this.join();
    if (typeof ResizeObserver !== 'undefined') {
      this.sizes = new ResizeObserver((entries) => {
        let changed = false;
        for (const entry of entries) {
          if (entry.target === this) changed = true;
          else if (this.observeResize) {
            const element = entry.target as HTMLElement;
            const next = Math.round(
              this.orientation === 'horizontal'
                ? element.offsetWidth
                : element.offsetHeight,
            );
            const before = this.heights.get(element);
            if (before !== undefined && before !== next) {
              this.send('item-resize', {
                key: this.keyOf(element),
                size: next,
              });
              changed = true;
            }
          }
        }
        if (changed) this.schedule();
      });
      this.sizes.observe(this);
    }
    if (typeof MutationObserver !== 'undefined') {
      this.mutations = new MutationObserver(() => {
        this.watch();
        this.schedule();
      });
      this.mutations.observe(this, {
        childList: true,
        attributes: true,
        subtree: false,
        attributeFilter: [
          'data-span',
          'data-column',
          'data-order',
          'data-group',
          'data-aspect-ratio',
          'hidden',
        ],
      });
    }
    if (typeof IntersectionObserver !== 'undefined') {
      this.visibility = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const element = entry.target as HTMLElement;
            const key = this.keyOf(element);
            if (entry.isIntersecting && !this.shown.has(element)) {
              this.shown.add(element);
              this.send('item-visible', { key });
            } else if (!entry.isIntersecting && this.shown.delete(element))
              this.send('item-hidden', { key });
          }
        },
        { threshold: this.visibilityThreshold },
      );
    }
    this.schedule();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('keydown', this.onKey);
    this.removeEventListener('pointerdown', this.onPointerDown);
    this.removeEventListener('focusin', this.onFocusIn);
    this.removeEventListener('compositionstart', this.onCompose);
    this.removeEventListener('compositionend', this.onCompose);
    globalThis.removeEventListener?.('beforeprint', this.onPrint);
    globalThis.removeEventListener?.('afterprint', this.onPrint);
    globalThis.removeEventListener?.('resize', this.onWindow);
    globalThis.visualViewport?.removeEventListener('resize', this.onWindow);
    globalThis.removeEventListener?.('scroll', this.onScroll, {
      capture: true,
    });
    this.leave();
    this.ownWorker?.terminate();
    this.ownWorker = null;
    this.workerKey = '';
    this.workerResult = null;
    this.sizes?.disconnect();
    this.mutations?.disconnect();
    this.visibility?.disconnect();
    this.cancelAnimations();
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.bind();
    const own = [...changed.keys()].some((name) =>
      [
        'columns',
        'breakpoints',
        'minColumnWidth',
        'maxColumnWidth',
        'maxColumns',
        'gap',
        'columnGap',
        'rowGap',
        'fluidGap',
        'gapMin',
        'gapMax',
        'orientation',
        'height',
        'preserveOrder',
        'tolerance',
        'packSeed',
        'items',
        'filter',
        'filterPredicate',
        'sortBy',
        'sortDirection',
        'density',
        'locale',
        'breakpointSource',
        'loading',
        'error',
        'columnsPortrait',
        'columnsLandscape',
        'collapseBelow',
        'overflowMode',
        'virtual',
        'overscan',
        'printColumns',
        'dataSaver',
        'useVisualViewport',
        'snapToPixels',
        'writingMode',
        'itemDir',
        'detectLanguage',
        'packPreference',
        'culturalPacking',
        'viewTransition',
        'reserveFormatSpace',
        'sampleValue',
        'ssrColumns',
      ].includes(String(name)),
    );
    if (changed.has('items')) {
      this.send('items-change', { count: this.items.length });
      if (this.announceChanges)
        this.speak(this.text('kitItems', { count: this.items.length }));
    }
    if (changed.has('performanceBudget')) this.degraded = false;
    if (changed.has('animationGroup')) {
      this.leave();
      this.join();
    }
    if (changed.has('safeAreaPadding'))
      this.style.setProperty(
        '--war-masonry-safe-extra',
        `${this.safeAreaPadding}px`,
      );
    if (changed.has('ssrColumns') && this.ssrColumns > 0)
      this.style.setProperty(
        '--war-masonry-ssr-columns',
        String(this.ssrColumns),
      );
    if (changed.has('tokenMap')) this.applyTokenMap();
    if (own) this.schedule();
  }

  // ------------------------------------------------- environment handlers

  private readonly onCompose = (event: Event): void => {
    this.composing = event.type === 'compositionstart';
    if (!this.composing && this.deferred) {
      this.deferred = false;
      this.schedule();
    }
  };

  private readonly onPrint = (event: Event): void => {
    const on = event.type === 'beforeprint';
    this.printing = on;
    if (this.printTokens)
      for (const [name, value] of Object.entries(this.printTokens)) {
        const key = name.startsWith('--') ? name : `--war-masonry-${name}`;
        if (on) {
          this.printSaved.set(key, this.style.getPropertyValue(key));
          this.style.setProperty(key, value);
        } else {
          const before = this.printSaved.get(key) ?? '';
          if (before) this.style.setProperty(key, before);
          else this.style.removeProperty(key);
        }
      }
    if (!on) this.printSaved.clear();
    this.layout();
  };

  private readonly onWindow = (): void => {
    if (
      this.breakpointSource === 'viewport' ||
      this.useVisualViewport ||
      this.snapToPixels
    )
      this.schedule();
  };

  private readonly onScroll = (): void => {
    if (!this.virtual || this.scrollFrame) return;
    if (typeof requestAnimationFrame === 'undefined') return;
    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = 0;
      this.applyWindow(this.lastSequence);
    });
  };

  private join(): void {
    if (!this.animationGroup) return;
    const set = groups.get(this.animationGroup) ?? new Set<WarMasonry>();
    set.add(this);
    groups.set(this.animationGroup, set);
  }

  private leave(): void {
    for (const [name, set] of groups) {
      set.delete(this);
      if (!set.size) groups.delete(name);
    }
  }

  private peers(): WarMasonry[] {
    const out = [...(groups.get(this.animationGroup) ?? [])];
    if (this.syncWith) out.push(this.syncWith);
    return out.filter((peer) => peer !== this);
  }

  private applyTokenMap(): void {
    for (const [component, semantic] of Object.entries(this.tokenMap ?? {})) {
      const name = component.startsWith('--')
        ? component
        : `--war-masonry-${component}`;
      const source = semantic.startsWith('--') ? semantic : `--${semantic}`;
      this.style.setProperty(name, `var(${source})`);
    }
  }

  /** Renames tokens of an older version, applies them and reports the result. */
  migrateTokens(old: Record<string, string>): WarMasonryTokenMigration {
    const result = migrateMasonryTokens(old);
    this.applyBrandTokens(result.tokens);
    return result;
  }

  /** Formats a number for the locale of the masonry. */
  formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
    return new Intl.NumberFormat(this.language, {
      numberingSystem: this.numberingSystem || undefined,
      ...options,
    }).format(value);
  }

  /** Formats a date with the locale, time zone and calendar of the masonry. */
  formatDate(value: Date, options?: Intl.DateTimeFormatOptions): string {
    return new Intl.DateTimeFormat(this.language, {
      calendar: this.calendar || undefined,
      timeZone: this.timeZone || undefined,
      numberingSystem: this.numberingSystem || undefined,
      dateStyle: 'medium',
      ...options,
    }).format(value);
  }

  /** Whether the connection or the user asks for less data. */
  get dataSaving(): boolean {
    if (this.dataSaver === 'on') return true;
    if (this.dataSaver === 'off') return false;
    const connection = (
      globalThis.navigator as
        (Navigator & { connection?: { saveData?: boolean } }) | undefined
    )?.connection;
    if (connection?.saveData) return true;
    return (
      this.preferReducedData &&
      (globalThis.matchMedia?.('(prefers-reduced-data: reduce)').matches ??
        false)
    );
  }

  /** Device pixels per CSS pixel. */
  get devicePixelRatio(): number {
    return globalThis.devicePixelRatio || 1;
  }

  /** The range of the page that is realised when `virtual` is on. */
  get renderWindow(): { start: number; end: number; realised: number } {
    return { ...this.windowRange };
  }

  private activeColumns(): number {
    if (this.printing && this.printColumns > 0) return this.printColumns;
    const portrait = globalThis.matchMedia?.('(orientation: portrait)').matches;
    const chosen = portrait ? this.columnsPortrait : this.columnsLandscape;
    return chosen > 0 ? chosen : this.columns;
  }

  private packRtl(): boolean {
    if (this.packPreference === 'rtl') return true;
    if (this.packPreference === 'ltr') return false;
    if (this.culturalPacking && isRtlLanguage(this.language)) return true;
    return this.direction === 'rtl';
  }

  private applyWindow(sequence: HTMLElement[]): void {
    const container = this.renderRoot.querySelector<HTMLElement>('.container');
    if (!container || !this.virtual) return;
    const top = -container.getBoundingClientRect().top;
    const start = top - this.overscan;
    const end = top + (globalThis.innerHeight || 0) + this.overscan;
    let fresh = 0;
    let realised = 0;
    for (const element of sequence) {
      const g = this.geometry.get(element);
      if (!g) continue;
      const inside = g.y + g.height >= start && g.y <= end;
      const hidden = element.hasAttribute('data-unrealised');
      if (inside && hidden) {
        if (this.renderBudget > 0 && fresh >= this.renderBudget) {
          this.onScroll();
          continue;
        }
        fresh++;
        element.removeAttribute('data-unrealised');
        this.send('item-realised', { key: g.key });
      } else if (!inside && !hidden) {
        element.style.blockSize = `${Math.max(1, g.height)}px`;
        element.setAttribute('data-unrealised', '');
        this.send('item-unrealised', { key: g.key });
      }
      if (!element.hasAttribute('data-unrealised')) realised++;
    }
    this.windowRange = { start, end, realised };
  }

  private motionSpec(): {
    duration: number;
    easing: string;
    stagger: number;
    enter: 'none' | 'fade' | 'scale';
  } {
    let duration = this.animationDuration;
    let easing = this.animationEasing;
    let stagger = this.stagger;
    let enter = this.enterAnimation;
    if (this.motionFromTokens) {
      const style = getComputedStyle(this);
      const raw = style.getPropertyValue('--war-masonry-duration').trim();
      const ms = raw.endsWith('ms')
        ? parseFloat(raw)
        : raw.endsWith('s')
          ? parseFloat(raw) * 1000
          : NaN;
      if (Number.isFinite(ms)) duration = ms;
      easing = style.getPropertyValue('--war-masonry-easing').trim() || easing;
    }
    const preset = this.preset ? getMasonryPreset(this.preset) : undefined;
    if (preset) {
      duration = preset.duration;
      easing = preset.easing;
      stagger = preset.stagger ?? stagger;
      enter = preset.enterAnimation ?? enter;
    }
    if (this.spring) {
      const spring = springEasing({
        stiffness: this.stiffness,
        damping: this.damping,
        mass: this.mass,
      });
      duration = spring.duration;
      easing = spring.easing;
    }
    return { duration, easing, stagger, enter };
  }

  /** Plays the exit animation of an item; resolves when it ends. */
  animateRemoval(key: string | number): Promise<void> {
    const element = this.elementOf(key);
    const at = element ? this.positions.get(element) : undefined;
    const target = element;
    if (
      !element ||
      !at ||
      typeof target?.animate !== 'function' ||
      this.reduced ||
      this.dataSaving
    )
      return Promise.resolve();
    const place = `translate(${at.x}px, ${at.y}px)`;
    const { duration, easing } = this.motionSpec();
    const gone = this.removalStrategy === 'collapse' ? 'scale(0.8)' : '';
    const animation = target.animate(
      [
        { opacity: 1, transform: place },
        { opacity: 0, transform: `${place} ${gone}` },
      ],
      { duration, easing, fill: 'forwards' },
    );
    return animation.finished.then(
      () => undefined,
      () => undefined,
    );
  }

  /** Moves an item from the place of another element into its own place. */
  morphTo(key: string | number, from: HTMLElement): Animation | undefined {
    const element = this.elementOf(key);
    const at = element && this.positions.get(element);
    if (
      !element ||
      !at ||
      typeof element.animate !== 'function' ||
      this.reduced
    )
      return undefined;
    const a = element.getBoundingClientRect();
    const b = from.getBoundingClientRect();
    const place = `translate(${at.x}px, ${at.y}px)`;
    const { duration, easing } = this.motionSpec();
    this.send('morph', { key: String(key) });
    return element.animate(
      [
        {
          transform: `translate(${at.x + b.left - a.left}px, ${at.y + b.top - a.top}px) scale(${a.width ? b.width / a.width : 1}, ${a.height ? b.height / a.height : 1})`,
        },
        { transform: place },
      ],
      { duration, easing },
    );
  }

  // ----------------------------------------------------------- elements

  private slotted(): HTMLElement[] {
    return Array.from(this.children).filter(
      (child): child is HTMLElement =>
        child instanceof HTMLElement && child.slot !== 'empty',
    );
  }

  /** Every item in source order: children first, then data items. */
  private everyItem(): HTMLElement[] {
    const own = Array.from(
      this.renderRoot.querySelectorAll<HTMLElement>('.item'),
    );
    return [...this.slotted(), ...own];
  }

  private keyOf(element: HTMLElement): string {
    const data = this.payload.get(element);
    if (data) return String(data[this.itemKey]);
    return (
      element.dataset.key ||
      element.id ||
      String(this.slotted().indexOf(element))
    );
  }

  private watch(): void {
    for (const element of this.slotted()) {
      if (!this.heights.has(element)) {
        this.sizes?.observe(element);
        this.visibility?.observe(element);
        this.heights.set(element, -1);
      }
    }
  }

  // -------------------------------------------------------------- layout

  /** Computes the layout now. */
  layout(): void {
    if (this.depth > 0) {
      this.pendingLayout = true;
      return;
    }
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.go();
  }

  /**
   * Packs on the main thread, or in the worker. With a worker the result of an
   * earlier identical request is used; otherwise the request is sent and
   * `null` is returned until the worker has answered. Without workers, or
   * after one fails, packing falls back to the main thread.
   */
  private packNow(
    items: WarMasonryPackItem[],
    options: WarMasonryPackOptions,
  ): ReturnType<typeof pack> | null {
    const worker = this.useWorker ? this.acquireWorker() : null;
    if (!worker) return pack(items, options);
    const key = JSON.stringify([items, options]);
    if (this.workerResult?.key === key) return this.workerResult.result;
    if (this.workerKey === key) return null;
    this.workerKey = key;
    const id = ++this.job;
    const onMessage = (event: { data: WarMasonryPackReply }) => {
      if (event.data.id !== id) return;
      cleanup();
      if (event.data.result && this.workerKey === key) {
        this.workerResult = { key, result: event.data.result };
        this.layout();
      } else if (event.data.error) this.workerFailed(event.data.error);
    };
    const onError = (event: { message?: string }) => {
      cleanup();
      this.workerFailed(event.message ?? 'worker error');
    };
    const cleanup = () => {
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
    };
    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);
    try {
      worker.postMessage({ id, items, options });
    } catch (error) {
      cleanup();
      this.workerFailed(String(error), false);
    }
    return this.useWorker && this.workerKey === key
      ? null
      : pack(items, options);
  }

  private acquireWorker(): WarMasonryWorkerLike | null {
    if (this.packerWorker) return this.packerWorker;
    if (!this.ownWorker && !this.workerLoading) {
      this.workerLoading = true;
      void import('./masonry-worker.js').then((m) => {
        if (!this.useWorker) return;
        this.ownWorker = m.createPackerWorker();
        if (this.ownWorker) this.layout();
      });
    }
    return this.ownWorker;
  }

  /** A crashed worker is dropped for good; packing goes back to the main thread. */
  private workerFailed(message: string, relayout = true): void {
    this.ownWorker?.terminate();
    this.ownWorker = null;
    this.packerWorker = null;
    this.useWorker = false;
    this.workerKey = '';
    this.send('error', { message: `packing worker failed: ${message}` });
    if (relayout) this.layout();
  }

  /** Runs the layout, inside a view transition when asked for. */
  private go(): void {
    const doc = this.ownerDocument as Document & {
      startViewTransition?: (update: () => void) => unknown;
    };
    if (
      this.viewTransition &&
      !this.reduced &&
      typeof doc.startViewTransition === 'function'
    ) {
      doc.startViewTransition(() => this.run());
      return;
    }
    this.run();
  }

  /** Marks the measurements as stale and lays out again. */
  invalidate(): void {
    this.heights.clear();
    for (const element of this.everyItem())
      element.style.removeProperty('block-size');
    this.layout();
  }

  /** Runs several changes and lays out once at the end. */
  batch(change: () => void): void {
    this.depth++;
    try {
      change();
    } finally {
      this.depth--;
    }
    if (this.depth === 0) {
      this.pendingLayout = false;
      this.layout();
    }
  }

  private schedule(): void {
    if (this.frame || !this.isConnected) return;
    if (
      typeof requestAnimationFrame === 'undefined' &&
      this.scheduler === 'frame'
    )
      return;
    if (this.scheduler === 'microtask') {
      this.frame = -1;
      queueMicrotask(() => {
        if (this.frame === -1) {
          this.frame = 0;
          this.go();
        }
      });
      return;
    }
    if (
      this.scheduler === 'idle' &&
      typeof requestIdleCallback === 'function'
    ) {
      this.frame = -1;
      requestIdleCallback(
        () => {
          if (this.frame === -1) {
            this.frame = 0;
            this.go();
          }
        },
        { timeout: 200 },
      );
      return;
    }
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.go();
    });
  }

  private get reduced(): boolean {
    if (this.motion === 'reduce') return true;
    if (this.motion === 'full') return false;
    return (
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ??
      false
    );
  }

  private compare(a: HTMLElement, b: HTMLElement): number {
    const by = this.sortBy;
    const collator = new Intl.Collator(this.language, { numeric: true });
    const read = (element: HTMLElement): string => {
      if (by === 'title') return element.textContent?.trim() ?? '';
      if (by === 'height')
        return String(this.heights.get(element) ?? 0).padStart(8, '0');
      const data = this.payload.get(element);
      const value = data?.[by];
      return typeof value === 'string' || typeof value === 'number'
        ? String(value)
        : (element.dataset[by] ?? '');
    };
    const result = collator.compare(read(a), read(b));
    return this.sortDirection === 'desc' ? -result : result;
  }

  private passes(element: HTMLElement, index: number): boolean {
    if (this.filterPredicate && !this.filterPredicate(element, index))
      return false;
    const filter = this.filter.trim();
    if (!filter || filter === '*') return true;
    const data = this.payload.get(element);
    const group = data?.group ?? element.dataset.group ?? '';
    if (!/[.#\[:>]/.test(filter))
      return filter
        .split(',')
        .map((part) => part.trim())
        .includes(String(group));
    try {
      return element.matches(filter);
    } catch {
      return true;
    }
  }

  /** Items that take part in the layout, in packing order. */
  private sequence(): HTMLElement[] {
    const all = this.everyItem();
    let list = all.filter((element, index) => this.passes(element, index));
    if (
      this.collapseBelow > 0 &&
      this.overflowMode === 'hide' &&
      this.lastWidth > 0 &&
      this.lastWidth < this.collapseBelow
    )
      list = list.filter(
        (element) =>
          Number(
            this.payload.get(element)?.priority ??
              element.dataset.priority ??
              1,
          ) <= 1,
      );
    for (const element of all) element.hidden = !list.includes(element);
    // Explicit `order` places items first, like CSS order.
    const orderOf = (element: HTMLElement) =>
      Number(this.payload.get(element)?.order ?? element.dataset.order ?? 0);
    list = [...list].sort((a, b) => orderOf(a) - orderOf(b));
    if (this.sortBy) list = [...list].sort((a, b) => this.compare(a, b));
    return list;
  }

  private effectiveGap(width: number): { column: number; row: number } {
    const scale =
      this.density === 'compact' ? 0.5 : this.density === 'spacious' ? 1.5 : 1;
    let base = this.gap;
    if (this.fluidGap)
      base = Math.min(this.gapMax, Math.max(this.gapMin, width * 0.02));
    base *= scale;
    const read = (value: string) =>
      value === '' || Number.isNaN(Number(value))
        ? base
        : Number(value) * scale;
    return { column: read(this.columnGap), row: read(this.rowGap) };
  }

  private run(): void {
    if (!this.isConnected) return;
    const container = this.renderRoot.querySelector<HTMLElement>('.container');
    if (!container) return;
    if (this.composing && this.deferDuringComposition) {
      this.deferred = true;
      return;
    }
    const started = globalThis.performance?.now() ?? 0;
    this.layoutCount++;
    const horizontal =
      this.orientation === 'horizontal' ||
      this.writingMode.startsWith('vertical');
    const rtl = this.packRtl();
    this.toggleAttribute('data-rtl', rtl);
    container.style.writingMode =
      this.writingMode === 'horizontal-tb' ? '' : this.writingMode;
    const width =
      this.breakpointSource === 'viewport'
        ? this.useVisualViewport
          ? (globalThis.visualViewport?.width ?? globalThis.innerWidth ?? 0)
          : (globalThis.innerWidth ?? 0)
        : container.clientWidth;
    this.lastWidth = width;
    const gaps = this.effectiveGap(width);
    const sequence = this.sequence();
    const total = sequence.length;
    const full = this.everyItem();
    sequence.forEach((element, index) => {
      element.setAttribute('role', this.itemRole);
      element.setAttribute('aria-setsize', String(total));
      element.setAttribute('aria-posinset', String(index + 1));
      element.setAttribute('part', 'item');
      if (this.reorderable)
        element.setAttribute(
          'aria-roledescription',
          this.text('masonrySortable'),
        );
      else element.removeAttribute('aria-roledescription');
    });
    this.updateRoving(sequence);
    const spans = sequence.map((element) =>
      Math.max(
        1,
        Number(this.payload.get(element)?.span ?? element.dataset.span ?? 1) ||
          1,
      ),
    );
    const maxSpan = Math.max(1, ...spans);
    let tracks: number;
    let trackSize: number;
    let rowSize = 0;
    if (horizontal) {
      tracks = Math.max(1, Math.round(this.columns) || 1);
      const space = Math.max(0, this.height - gaps.row * (tracks - 1));
      rowSize = space / tracks;
      trackSize = rowSize;
    } else {
      tracks = resolveTracks(width, {
        columns: this.activeColumns(),
        breakpoints: this.breakpoints,
        minWidth: this.minColumnWidth,
        maxWidth: this.maxColumnWidth,
        maxTracks: this.maxColumns,
        gap: gaps.column,
      });
      if (width === 0 && this.ssrColumns > 0) tracks = this.ssrColumns;
      trackSize = Math.max(0, (width - gaps.column * (tracks - 1)) / tracks);
    }
    void maxSpan;
    this.tracks = tracks;
    // Write every size first and read afterwards, so the browser measures once.
    sequence.forEach((element, index) => {
      const span = Math.min(tracks, spans[index]!);
      const along =
        span * trackSize + (span - 1) * (horizontal ? gaps.row : gaps.column);
      const ratio = Number(
        this.payload.get(element)?.aspectRatio ??
          element.dataset.aspectRatio ??
          0,
      );
      const fixed = this.payload.get(element)?.height;
      if (horizontal) {
        element.style.blockSize = `${along}px`;
        element.style.inlineSize = 'max-content';
        element.style.maxInlineSize = '100%';
      } else {
        element.style.inlineSize = `${along}px`;
        element.style.maxInlineSize = '';
        const known = this.heights.get(element) ?? 0;
        element.style.blockSize = fixed
          ? `${fixed}px`
          : this.virtual && element.hasAttribute('data-unrealised')
            ? `${known > 0 ? known : this.estimateSize}px`
            : '';
      }
      element.style.aspectRatio = ratio > 0 ? String(ratio) : '';
      if (this.itemDir === 'auto') element.setAttribute('dir', 'auto');
      if (this.detectLanguage || this.itemLang) {
        const own = this.payload.get(element)?.[this.itemLang];
        const text = element.textContent ?? '';
        const lang =
          typeof own === 'string'
            ? own
            : this.detectLanguage
              ? detectScriptLanguage(text)
              : undefined;
        if (
          lang &&
          (!element.hasAttribute('lang') ||
            element.hasAttribute('data-lang-auto'))
        ) {
          element.setAttribute('lang', lang);
          element.setAttribute('data-lang-auto', '');
        }
      }
      if (this.reserveFormatSpace && this.sampleValue)
        for (const slot of element.querySelectorAll<HTMLElement>(
          '[data-format]',
        ))
          slot.style.minInlineSize = `${this.sampleValue.length}ch`;
      if (this.viewTransition || this.sharedElement) {
        const id = element.dataset.transitionId;
        const name =
          this.sharedElement && id
            ? id
            : `${this.viewTransitionName}-${this.keyOf(element)}`;
        element.style.setProperty(
          'view-transition-name',
          name.replace(/[^a-zA-Z0-9_-]/g, '-'),
        );
      }
    });
    const sizes = sequence.map((element) =>
      horizontal ? element.offsetWidth : element.offsetHeight,
    );
    const items: WarMasonryPackItem[] = sequence.map((element, index) => {
      const column =
        this.payload.get(element)?.column ?? element.dataset.column;
      return {
        size: sizes[index]!,
        span: spans[index]!,
        track:
          column === undefined || column === '' ? undefined : Number(column),
      };
    });
    const packOptions: WarMasonryPackOptions = {
      tracks,
      gap: horizontal ? gaps.column : gaps.row,
      preserveOrder: this.preserveOrder,
      tolerance: this.tolerance,
      seed: this.packSeed,
    };
    const packed = this.packNow(items, packOptions);
    if (!packed) {
      // The worker answers later and asks for this layout again.
      this.layoutCount--;
      return;
    }
    this.lengths = packed.lengths.map((length) =>
      Math.max(0, length - (horizontal ? gaps.column : gaps.row)),
    );
    const moves: {
      element: HTMLElement;
      from?: { x: number; y: number };
      to: { x: number; y: number };
    }[] = [];
    this.geometry = new Map();
    sequence.forEach((element, index) => {
      const place = packed.placements[index]!;
      const across =
        place.track * (trackSize + (horizontal ? gaps.row : gaps.column));
      const sizeAcross =
        place.span * trackSize +
        (place.span - 1) * (horizontal ? gaps.row : gaps.column);
      let x = horizontal ? place.offset : across;
      const y = horizontal ? across : place.offset;
      void y;
      const w = horizontal ? place.size : sizeAcross;
      const h = horizontal ? sizeAcross : place.size;
      if (rtl) x = (horizontal ? packed.length : width) - x - w;
      if (this.snapToPixels) {
        const ratio = this.devicePixelRatio;
        x = Math.round(x * ratio) / ratio;
      }
      const to = {
        x,
        y: this.snapToPixels
          ? Math.round(y * this.devicePixelRatio) / this.devicePixelRatio
          : y,
      };
      const from = this.positions.get(element);
      element.style.transform = `translate(${to.x}px, ${to.y}px)`;
      this.positions.set(element, to);
      this.heights.set(element, place.size);
      this.geometry.set(element, {
        key: this.keyOf(element),
        x,
        y,
        width: w,
        height: h,
        column: place.track,
        span: place.span,
      });
      moves.push({ element, from, to });
    });
    for (const element of full)
      if (!sequence.includes(element)) this.positions.delete(element);
    if (horizontal) {
      container.style.blockSize = `${this.height}px`;
      container.style.inlineSize = `${Math.max(width, packed.length)}px`;
      this.style.overflowX = 'auto';
    } else {
      container.style.blockSize = total ? `${packed.length}px` : '';
      container.style.inlineSize = '';
      this.style.overflowX = '';
    }
    this.lastSequence = sequence;
    this.applyWindow(sequence);
    this.toggleAttribute('data-ready', true);
    if (!this.viewTransition) this.play(moves);
    this.watch();
    for (const element of this.everyItem())
      if (!this.sizes || this.heights.has(element)) {
        this.sizes?.observe(element);
        this.visibility?.observe(element);
      }
    const spent = (globalThis.performance?.now() ?? 0) - started;
    if (this.performanceBudget > 0 && spent > this.performanceBudget) {
      this.degraded = true;
      this.send('budget-exceeded', {
        duration: spent,
        budget: this.performanceBudget,
      });
    }
    if (this.animationGroup || this.syncWith)
      for (const peer of this.peers())
        if (!peer.syncing && !this.syncing) {
          peer.syncing = true;
          peer.layout();
          peer.syncing = false;
        }
    this.send('layout', {
      columns: tracks,
      lengths: this.lengths,
      length: packed.length,
      count: total,
    });
  }

  private play(
    moves: {
      element: HTMLElement;
      from?: { x: number; y: number };
      to: { x: number; y: number };
    }[],
  ): void {
    const motion = this.motionSpec();
    if (
      !this.animated ||
      this.reduced ||
      this.dataSaving ||
      this.degraded ||
      motion.duration <= 0
    )
      return;
    const order = moves.length;
    const animations: Animation[] = [];
    moves.forEach(({ element, from, to }, index) => {
      const target = element as Animatable;
      if (typeof target.animate !== 'function') return;
      const rank =
        this.staggerFrom === 'end'
          ? order - 1 - index
          : this.staggerFrom === 'center'
            ? Math.abs(index - (order - 1) / 2)
            : index;
      const options: KeyframeAnimationOptions = {
        duration: motion.duration,
        easing: motion.easing,
        delay: rank * motion.stagger,
        fill: 'backwards',
      };
      const place = (point: { x: number; y: number }) =>
        `translate(${point.x}px, ${point.y}px)`;
      if (!from) {
        if (motion.enter === 'none') return;
        animations.push(
          target.animate(
            [
              {
                opacity: 0,
                transform: `${place(to)} ${motion.enter === 'scale' ? 'scale(0.85)' : ''}`,
              },
              { opacity: 1, transform: place(to) },
            ],
            options,
          ),
        );
      } else if (from.x !== to.x || from.y !== to.y) {
        animations.push(
          target.animate(
            [{ transform: place(from) }, { transform: place(to) }],
            options,
          ),
        );
      }
    });
    if (!animations.length) return;
    this.cancelAnimations(false);
    this.running = animations;
    this.send('animation-start', { count: animations.length });
    void Promise.allSettled(animations.map((a) => a.finished)).then(() => {
      if (this.running === animations) {
        this.running = [];
        this.send('animation-end', { count: animations.length });
      }
    });
  }

  /** Stops moving items; they jump to their final place. */
  cancelAnimations(notify = true): void {
    const running = this.running;
    this.running = [];
    for (const animation of running) animation.cancel();
    if (notify && running.length)
      this.send('animation-cancel', { count: running.length });
  }

  // ----------------------------------------------------------- geometry

  getItemGeometry(key: string | number): WarMasonryGeometry | undefined {
    for (const value of this.geometry.values())
      if (value.key === String(key)) return value;
    return undefined;
  }

  getColumnHeights(): number[] {
    return [...this.lengths];
  }

  get columnCount(): number {
    return this.tracks;
  }

  /** Moves one item to a fixed column and lays out again. */
  placeItem(key: string | number, column: number): void {
    const element = this.elementOf(key);
    if (!element) return;
    const data = this.payload.get(element);
    if (data)
      this.items = this.items.map((item) =>
        item === data ? { ...item, column } : item,
      );
    else element.dataset.column = String(column);
    this.layout();
  }

  private elementOf(key: string | number): HTMLElement | undefined {
    return this.everyItem().find(
      (element) => this.keyOf(element) === String(key),
    );
  }

  // ----------------------------------------------------------- data items

  appendItems(more: WarMasonryItemData[]): void {
    this.items = [...this.items, ...more];
  }

  prependItems(more: WarMasonryItemData[]): void {
    this.items = [...more, ...this.items];
  }

  insertItemsBefore(anchor: string | number, more: WarMasonryItemData[]): void {
    const at = this.items.findIndex(
      (item) => String(item[this.itemKey]) === String(anchor),
    );
    this.items =
      at < 0
        ? [...this.items, ...more]
        : [...this.items.slice(0, at), ...more, ...this.items.slice(at)];
  }

  insertItemsAfter(anchor: string | number, more: WarMasonryItemData[]): void {
    const at = this.items.findIndex(
      (item) => String(item[this.itemKey]) === String(anchor),
    );
    this.items =
      at < 0
        ? [...this.items, ...more]
        : [
            ...this.items.slice(0, at + 1),
            ...more,
            ...this.items.slice(at + 1),
          ];
  }

  removeItem(key: string | number): void {
    const element = this.elementOf(key);
    if (!element) return;
    if (
      this.removalStrategy !== 'instant' &&
      this.animated &&
      !this.reduced &&
      !this.dataSaving
    ) {
      if (
        !this.send(
          'item-remove',
          { key: String(key), strategy: this.removalStrategy },
          true,
        )
      )
        return;
      void this.animateRemoval(key).then(() => this.finishRemoval(key));
      return;
    }
    this.finishRemoval(key);
  }

  private finishRemoval(key: string | number): void {
    const element = this.elementOf(key);
    if (!element) return;
    const keep = element.contains(this.ownerDocument.activeElement)
      ? this.sequence()[Math.max(0, this.sequence().indexOf(element) - 1)]
      : undefined;
    if (this.payload.has(element))
      this.items = this.items.filter(
        (item) => String(item[this.itemKey]) !== String(key),
      );
    else element.remove();
    if (keep && keep !== element)
      void this.updateComplete.then(() => keep.focus());
  }

  updateItem(key: string | number, patch: Partial<WarMasonryItemData>): void {
    this.items = this.items.map((item) =>
      String(item[this.itemKey]) === String(key) ? { ...item, ...patch } : item,
    );
  }

  /** Adds an item that is shown but not confirmed yet. */
  optimisticAdd(item: WarMasonryItemData): void {
    this.appendItems([{ ...item, pending: true }]);
  }

  confirmItem(key: string | number): void {
    this.updateItem(key, { pending: false });
  }

  rollbackItem(key: string | number): void {
    this.removeItem(key);
  }

  // ----------------------------------------------------------- order

  /** Moves the item at `from` to `to`, counting visible and hidden items. */
  reorder(from: number, to: number, cause = 'api'): boolean {
    const list = this.everyItem();
    const element = list[from];
    if (!element || to < 0 || to >= list.length || from === to) return false;
    const key = this.keyOf(element);
    const dataItems = list.filter((item) => this.payload.has(item));
    if (this.payload.has(element)) {
      const lead = list.length - dataItems.length;
      const next = [...this.items];
      const [moved] = next.splice(from - lead, 1);
      next.splice(Math.max(0, to - lead), 0, moved!);
      this.items = next;
    } else {
      const target = list[to]!;
      if (this.payload.has(target)) return false;
      if (from < to) target.after(element);
      else target.before(element);
    }
    this.send('reorder', { key, from, to, cause });
    this.speak(this.text('masonryMoved', { position: to + 1 }));
    this.layout();
    return true;
  }

  /** Sorts the items for good, using the given comparison. */
  sort(compare: (a: HTMLElement, b: HTMLElement) => number): void {
    const list = [...this.slotted()].sort(compare);
    this.batch(() => {
      for (const element of list) this.appendChild(element);
    });
  }

  snapshot(): WarMasonrySnapshot {
    return {
      order: this.everyItem().map((element) => this.keyOf(element)),
      filter: this.filter,
      sortBy: this.sortBy,
    };
  }

  restore(state: WarMasonrySnapshot): void {
    this.batch(() => {
      this.filter = state.filter;
      this.sortBy = state.sortBy;
      const rank = new Map(state.order.map((key, index) => [key, index]));
      const byRank = (a: HTMLElement, b: HTMLElement) =>
        (rank.get(this.keyOf(a)) ?? 1e9) - (rank.get(this.keyOf(b)) ?? 1e9);
      for (const element of [...this.slotted()].sort(byRank))
        this.appendChild(element);
      this.items = [...this.items].sort(
        (a, b) =>
          (rank.get(String(a[this.itemKey])) ?? 1e9) -
          (rank.get(String(b[this.itemKey])) ?? 1e9),
      );
    });
  }

  // ----------------------------------------------------------- keyboard

  private updateRoving(sequence: HTMLElement[]): void {
    this.active = Math.min(this.active, Math.max(0, sequence.length - 1));
    sequence.forEach((element, index) => {
      if (this.keyboardNavigation)
        element.tabIndex = index === this.active ? 0 : -1;
    });
  }

  private readonly onFocusIn = (event: FocusEvent): void => {
    const list = this.sequence();
    const index = list.findIndex((element) =>
      element.contains(event.target as Node),
    );
    if (index >= 0 && index !== this.active) {
      this.active = index;
      this.updateRoving(list);
    }
  };

  private neighbour(from: HTMLElement, key: string): HTMLElement | undefined {
    const here = this.geometry.get(from);
    if (!here) return undefined;
    const rtl = this.direction === 'rtl';
    const vector: Record<string, [number, number]> = {
      ArrowRight: [rtl ? -1 : 1, 0],
      ArrowLeft: [rtl ? 1 : -1, 0],
      ArrowDown: [0, 1],
      ArrowUp: [0, -1],
    };
    const [dx, dy] = vector[key] ?? [0, 0];
    let best: HTMLElement | undefined;
    let score = Infinity;
    for (const [element, g] of this.geometry) {
      if (element === from) continue;
      const mx = g.x + g.width / 2 - (here.x + here.width / 2);
      const my = g.y + g.height / 2 - (here.y + here.height / 2);
      const along = mx * dx + my * dy;
      if (along <= 0) continue;
      const across = Math.abs(dx ? my : mx);
      const value = along + across * 2;
      if (value < score) {
        score = value;
        best = element;
      }
    }
    return best;
  }

  private readonly onKey = (event: KeyboardEvent): void => {
    if (!this.keyboardNavigation) return;
    const list = this.sequence();
    const from = list.findIndex((element) =>
      element.contains(event.target as Node),
    );
    if (from < 0) return;
    const current = list[from]!;
    const arrows = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'];
    if (
      this.reorderable &&
      (event.key === ' ' || event.key === 'Enter') &&
      event.target === current
    ) {
      event.preventDefault();
      if (this.grabbed === current) this.drop(current);
      else {
        this.grabbed = current;
        this.grabbedFrom = this.everyItem().indexOf(current);
        current.setAttribute('data-grabbed', '');
        current.setAttribute('aria-pressed', 'true');
        this.speak(this.text('masonryGrabbed', { position: from + 1 }));
      }
      return;
    }
    if (this.grabbed && event.key === 'Escape') {
      event.preventDefault();
      const now = this.everyItem().indexOf(this.grabbed);
      this.reorder(now, this.grabbedFrom, 'keyboard');
      this.drop(this.grabbed);
      return;
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      list[event.key === 'Home' ? 0 : list.length - 1]?.focus();
      return;
    }
    if (!arrows.includes(event.key)) return;
    event.preventDefault();
    if (this.grabbed === current || (this.reorderable && event.ctrlKey)) {
      const step =
        event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
      const target = list[from + step];
      if (!target) return;
      const all = this.everyItem();
      this.reorder(all.indexOf(current), all.indexOf(target), 'keyboard');
      void this.updateComplete.then(() => current.focus());
      return;
    }
    const next = this.neighbour(current, event.key);
    if (next) next.focus();
  };

  private drop(element: HTMLElement): void {
    element.removeAttribute('data-grabbed');
    element.removeAttribute('aria-pressed');
    this.grabbed = null;
    this.speak(
      this.text('masonryDropped', {
        position: this.sequence().indexOf(element) + 1,
      }),
    );
  }

  // ----------------------------------------------------------- pointer

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (!this.reorderable || event.button !== 0) return;
    const element = this.sequence().find((item) =>
      item.contains(event.target as Node),
    );
    if (!element) return;
    const start = { x: event.clientX, y: event.clientY };
    const base = this.positions.get(element) ?? { x: 0, y: 0 };
    let moved = false;
    const move = (e: PointerEvent) => {
      const dx = (e.clientX - start.x) * this.dragElasticity;
      const dy = (e.clientY - start.y) * this.dragElasticity;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      moved = true;
      element.setAttribute('data-grabbed', '');
      if (this.followPointer)
        element.style.transform = `translate(${base.x + dx}px, ${base.y + dy}px)`;
    };
    const up = (e: PointerEvent) => {
      this.ownerDocument.removeEventListener('pointermove', move);
      this.ownerDocument.removeEventListener('pointerup', up);
      element.removeAttribute('data-grabbed');
      if (moved) {
        const box = this.getBoundingClientRect();
        const px = e.clientX - box.left;
        const py = e.clientY - box.top;
        const target = [...this.geometry].find(
          ([other, g]) =>
            other !== element &&
            px >= g.x &&
            px <= g.x + g.width &&
            py >= g.y &&
            py <= g.y + g.height,
        )?.[0];
        const all = this.everyItem();
        if (target)
          this.reorder(all.indexOf(element), all.indexOf(target), 'pointer');
      }
      this.layout();
    };
    this.ownerDocument.addEventListener('pointermove', move);
    this.ownerDocument.addEventListener('pointerup', up);
  };

  // ----------------------------------------------------------- tokens

  /** Current values of the tokens of this element. */
  inspectTokens(): Record<string, string> {
    const style = getComputedStyle(this);
    const names = [
      '--war-masonry-item-bg',
      '--war-masonry-item-border',
      '--war-masonry-item-radius',
      '--war-masonry-item-shadow',
      '--war-masonry-item-padding',
      '--war-masonry-duration',
      '--war-masonry-easing',
      '--war-masonry-focus',
    ];
    return Object.fromEntries(
      names.map((name) => [name, style.getPropertyValue(name).trim()]),
    );
  }

  /** Sets tokens, for example from a brand file. */
  applyBrandTokens(tokens: Record<string, string>): void {
    for (const [name, value] of Object.entries(tokens))
      this.style.setProperty(
        name.startsWith('--') ? name : `--war-masonry-${name}`,
        value,
      );
    this.schedule();
  }

  /** The tokens as CSS, JSON or a list for design tools. */
  exportMasonryTokens(format: 'css' | 'json' = 'css'): string {
    const tokens = this.inspectTokens();
    return format === 'json'
      ? JSON.stringify(tokens, null, 2)
      : `:root {\n${Object.entries(tokens)
          .map(([k, v]) => `  ${k}: ${v};`)
          .join('\n')}\n}`;
  }

  /** What assistive technology gets for every item. */
  getAccessibilitySnapshot(): {
    key: string;
    role: string | null;
    label: string;
    position: number;
    count: number;
    tabindex: number;
  }[] {
    return this.sequence().map((element) => ({
      key: this.keyOf(element),
      role: element.getAttribute('role'),
      label:
        element.getAttribute('aria-label') ?? element.textContent?.trim() ?? '',
      position: Number(element.getAttribute('aria-posinset')),
      count: Number(element.getAttribute('aria-setsize')),
      tabindex: element.tabIndex,
    }));
  }

  override asText(): string[] {
    return this.sequence().map(
      (element, index) =>
        `${index + 1}. ${element.getAttribute('aria-label') ?? element.textContent?.trim() ?? ''}`,
    );
  }

  protected override get defaultKeys(): Record<string, string> {
    return {
      'Arrow keys': this.text('masonryKeyMove'),
      'Home / End': this.text('masonryKeyEnds'),
      ...(this.reorderable
        ? {
            Space: this.text('masonryKeyGrab'),
            'Ctrl+Arrow': this.text('masonryKeyShift'),
          }
        : {}),
    };
  }

  // ----------------------------------------------------------- render

  private dataItem(item: WarMasonryItemData): TemplateResult {
    const key = String(item[this.itemKey]);
    return html`<div
      class="item"
      part="item"
      data-key=${key}
      ?data-pending=${item.pending}
      aria-busy=${item.pending ? 'true' : 'false'}
      data-group=${String(item.group ?? '')}
    >
      ${
        this.renderItem
          ? this.renderItem(item)
          : html`<strong>${this.isolate(item.title ?? key)}</strong>${
                item.body ? html`<p>${this.isolate(item.body)}</p>` : nothing
              }`
      }
    </div>`;
  }

  protected override render(): TemplateResult {
    const empty = !this.slotted().length && !this.items.length;
    const status =
      this.error || this.loading || empty ? this.renderStatus(empty) : null;
    return this.kit(
      html`${
          this.skipLink
            ? html`<a
                class="skip"
                href="#after"
                @click=${(event: Event) => {
                  event.preventDefault();
                  this.renderRoot.querySelector<HTMLElement>('#after')?.focus();
                }}
                >${this.skipLinkLabel}</a
              >`
            : nothing
        }
        <div
          class="container"
          part="container"
          role="list"
          aria-label=${this.label || this.text('masonryLabel')}
          aria-describedby=${this.reorderable ? 'instructions' : nothing}
          aria-busy=${this.loading ? 'true' : 'false'}
        >
          ${status ?? nothing}<slot
            @slotchange=${() => {
              this.watch();
              this.schedule();
            }}
          ></slot
          >${repeat(
            this.items,
            (item) => String(item[this.itemKey]),
            (item) => this.dataItem(item),
          )}
        </div>
        ${
          this.reorderable
            ? html`<p id="instructions" class="sr-only" hidden>
                ${this.reorderInstructions || this.text('masonryInstructions')}
              </p>`
            : nothing
        }
        ${this.skipLink ? html`<span id="after" tabindex="-1"></span>` : nothing}
        ${this.renderExtras()}`,
    );
  }

  protected override firstUpdated(): void {
    this.watch();
    this.schedule();
  }

  private bind(): void {
    const nodes = Array.from(
      this.renderRoot.querySelectorAll<HTMLElement>('.item'),
    );
    this.payload = new Map();
    nodes.forEach((node, index) => {
      const data = this.items[index];
      if (data) this.payload.set(node, data);
    });
    this.schedule();
  }
}

defineWarElement('masonry', WarMasonry);

declare global {
  interface HTMLElementTagNameMap {
    'war-masonry': WarMasonry;
  }
}
