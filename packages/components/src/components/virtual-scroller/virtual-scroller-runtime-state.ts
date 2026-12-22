import type * as perfKit from './virtual-scroller-perf.js';
import { VirtualScrollerListState } from './virtual-scroller-list-state.js';
import type { WarVirtualScrollerScrollOptions } from './virtual-scroller-scroll.js';
import type { WarVirtualScrollerRange } from './virtual-scroller-api-types.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';

/** Private announcement, environment and timing state. */
export abstract class VirtualScrollerRuntimeState extends VirtualScrollerListState {
  static readonly lists = new Set<WarVirtualScroller>();

  static dragging: {
    source: WarVirtualScroller;
    group: string;
    keys: unknown[];
  } | null = null;

  protected static readonly leaks =
    typeof FinalizationRegistry === 'function'
      ? new FinalizationRegistry<string>((label) => {
          console.warn(
            `war-virtual-scroller leaked without destroy(): ${label}`,
          );
        })
      : null;

  protected didName = false;
  // theming, skin, density, class hooks (A10)
  protected flagScrolling = false;
  protected flagTimer: ReturnType<typeof setTimeout> | undefined;
  protected appliedTokens = new Set<string>();
  protected ownedClasses = new WeakMap<Element, string[]>();
  protected lastTheme = '';
  protected lastFallback = '';
  protected lastDensityName = '';
  protected autoItemSize: number | null = null;
  protected densityTouched = false;
  protected warnedStyle = new Set<string>();
  protected errorRetries = 0;
  // groups, container reflow and animated resizes (A03 follow-up)
  protected lastBulkMs = 0;
  protected bulkAnchor: { key: unknown; screen: number; after: number } | null =
    null;
  protected staleKeys = new Set<unknown>();
  protected transitions = 0;
  protected heldResizes = new Map<number, number>();
  protected transitionFallback: ReturnType<typeof setTimeout> | undefined;
  // developer experience (A14)
  protected devOnce = new Set<string>();
  protected devUnbounded = false;
  protected devTimer: ReturnType<typeof setTimeout> | undefined;
  protected frozen = new Map<unknown, number>();
  protected sizeHistory = new Map<unknown, { size: number; at: number }[]>();
  protected measuredAt = new Map<unknown, number>();
  protected providerStop: (() => void) | null = null;
  protected lastRangeDetail: WarVirtualScrollerRange | null = null;
  protected detDone = false;
  // scroll containers and environment support (A12)
  protected targetKind: 'element' | 'window' | 'parent' = 'element';
  protected targetEl: HTMLElement | null = null;
  protected targetSize = 0;
  protected targetDirty = true;
  protected targetCleanup: (() => void) | null = null;
  protected targetWarned = false;
  protected envListeners: perfKit.WarVirtualScrollerListenerInfo[] = [];
  protected visible = true;
  protected queuedJump: {
    index: number;
    options: WarVirtualScrollerScrollOptions;
  } | null = null;
  protected containerW = 0;
  protected containerH = 0;
  protected resizeTimer: ReturnType<typeof setTimeout> | undefined;
  protected hostWatch: ResizeObserver | null = null;
  protected reachedEnd = false;
  protected breakpoint: number | null = null;
  protected orientationNow = '';
  protected dprWatch: { query: MediaQueryList; handler: () => void } | null =
    null;
  protected scrollWrites = 0;
  protected blankFrames = 0;
  protected checkedFrames = 0;
  protected fallbackSeen = new Set<string>();
  protected savedOffset: number | null = null;
  protected hydrated = true;
  protected didHydrate = false;
  protected boundaryWheel: ((event: WheelEvent) => void) | null = null;
  protected lastRenderMode = 'virtual';
  protected staticTruncated = false;
  // performance and scalability (A11)
  protected perfEvents = 0;
  protected perfRenders = 0;
  protected perfFrames = 0;
  protected perfMaxFrame = 0;
  protected perfFirst = 0;
  protected perfBorn = 0;
  protected perfViolations = 0;
  protected perfEvictions = 0;
  protected perfSampled = 0;
  protected perfTimer: ReturnType<typeof setInterval> | undefined;
  protected perfFrameTimes: number[] = [];
  protected perfLongTasks = 0;
  protected perfObserver: PerformanceObserver | null = null;
  protected perfHudLine = '';
  protected perfDestroyed = false;
  protected phase: 'idle' | 'read' | 'write' = 'idle';
  protected scrollDir = 0;
  protected queuedOffset: number | null = null;
  protected frameCancel: (() => void) | null = null;
  protected listenerLog: perfKit.WarVirtualScrollerListenerInfo[] = [];
  protected observed = new Set<HTMLElement>();
  protected fullRows = new Set<number>();
  protected sizeBlock: Float64Array | null = null;
  protected listenerCache = new Map<string, EventListenerObject>();
}
