import { WarKitElement } from '../../base/war-kit-element.js';
import { VirtualScrollerIdleSource } from './virtual-scroller-idle-source.js';
import type { VirtualScrollerSource } from './virtual-scroller-source.js';
import type { VirtualScrollerEngine } from './virtual-scroller-idle-source.js';
import type { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import type { VirtualScrollerAxis } from './virtual-scroller-model.js';
import type { WarVirtualScrollerStatus } from './virtual-scroller-scroll.js';
import type { VirtualScrollerSourceOptions } from './virtual-scroller-source.js';
import type { WarVirtualScrollerGroup, WarVirtualScrollerRow } from './virtual-scroller-groups.js';
import type { WarVirtualScrollerState, WarVirtualScrollerSizes } from './virtual-scroller-api-types.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';

let nextId = 0;

/** Private list, measure and interaction state. */
export abstract class VirtualScrollerListState extends WarKitElement {
  protected readonly uid = `war-vs-${nextId++}`;
  protected axis: VirtualScrollerAxis | null = null;
  protected axisKey = '';
  protected scrollOffset = 0;
  protected lastScroll = 0;
  protected lastTime = 0;
  protected boost = 1;
  protected settleTimer: ReturnType<typeof setTimeout> | undefined;
  protected measured = new Map<unknown, number>();
  protected observer: ResizeObserver | null = null;
  protected keysByIndex: unknown[] = [];
  protected anchor: { key: unknown; within: number } | null = null;
  protected lastRange = '';
  protected created = 0;
  protected recycled = 0;
  protected slots = new Map<number, number>();
  protected pendingScroll: number | null = null;
  protected focusIndex = -1;
  protected hits = 0;
  protected misses = 0;
  protected deferred = 0;
  protected lastAnchorKey: unknown = undefined;
  protected lastTotal = -1;
  protected corrections: { cause: string; key: unknown; delta: number }[] = [];
  protected scrollCross = 0;
  protected gridKey = '';
  protected gridRows: VirtualAxis | null = null;
  protected gridCols: VirtualAxis | null = null;
  protected lastLayout = '';
  protected lastFirst = 0;
  protected didInitial = false;
  protected lastLanes = 0;
  protected inner = new Map<unknown, WarVirtualScrollerState>();
  protected updates = 0;
  protected lastInvalidate = -1;
  protected warned = new Set<string>();
  protected src: VirtualScrollerEngine = new VirtualScrollerIdleSource(
    ...this.sourceWiring(),
  );
  protected offline = false;
  protected pulling = false;
  protected iterDone = false;
  protected iterRef: unknown = null;
  protected pendingEnd = false;
  protected pendingStart = false;
  protected reached = false;
  protected needKey = '';
  protected lastBlock: number | undefined;
  protected lastMode: string | undefined;
  protected lastBase = 0;
  protected lastSpeed = 0;
  protected sizesRef: WarVirtualScrollerSizes | null = null;
  protected keyFnRef: unknown = null;
  protected itemsRef: unknown[] | null = null;
  protected rows: WarVirtualScrollerRow[] | null = null;
  protected groupList: WarVirtualScrollerGroup[] = [];
  protected active: {
    id: number;
    finish: (status: WarVirtualScrollerStatus) => void;
    interrupt: boolean;
  } | null = null;
  protected chain: Promise<unknown> = Promise.resolve();
  protected requestId = 0;
  protected keyMap = new Map<unknown, number>();
  protected keyMapFor: unknown[] | null = null;
  protected didReady = false;
  protected followSmooth = false;
  protected followAdjusts = 0;
  protected detached = false;
  protected unread = 0;
  protected firstUnread: unknown = undefined;
  protected lastLength = 0;
  protected jump = { top: false, bottom: false };
  protected saveTimer: ReturnType<typeof setTimeout> | undefined;
  protected bottomState = true;
  protected startState = false;
  /** The cell that has keyboard focus in a grid. */
  activeCell: [number, number] = [0, 0];
  protected collapsed = new Set<unknown>();
  protected expanded = new Set<unknown>();
  protected loadedKids = new Map<unknown, unknown[]>();
  protected loadingNodes = new Set<unknown>();
  protected failedNodes = new Set<unknown>();
  protected rowsDirty = true;
  protected recomputes = 0;
  protected activePath: unknown[] = [];
  protected pushPx = 0;
  protected lastInset = -1;
  protected lastProgress = 0;
  protected railLabel = '';
  protected railTimer: ReturnType<typeof setTimeout> | undefined;
  protected railDrag = false;
  protected pinTop = 0;
  protected sigs: unknown[] = [];
  // ---- selection, focus, drag ------------------------------------------
  protected picked = new Set<unknown>();
  protected allMode = false;
  protected excluded = new Set<unknown>();
  protected anchorKey: unknown = undefined;
  protected focusKey: unknown = undefined;
  protected focusAt = -1;
  protected modality: 'mouse' | 'touch' | 'keyboard' = 'mouse';
  protected selRef: unknown = null;
  protected focusInside = false;
  protected parking = false;
  protected suppressClick = false;
  protected typed = '';
  protected typedTimer: ReturnType<typeof setTimeout> | undefined;
  protected drag: {
    keys: unknown[];
    from: number;
    to: number;
    source: 'pointer' | 'keyboard';
    started: boolean;
    x: number;
    y: number;
    x0: number;
    y0: number;
    group: string;
    accepted: Map<WarVirtualScroller, boolean>;
    target: WarVirtualScroller | null;
    handle: boolean;
  } | null = null;
  protected autoSpeed = 0;
  protected autoFrame = 0;
  protected press: {
    key: unknown;
    x: number;
    y: number;
    timer?: ReturnType<typeof setTimeout>;
    pointer: string;
  } | null = null;
  protected swipe: {
    index: number;
    x: number;
    y: number;
    dx: number;
    locked: boolean | null;
  } | null = null;
  protected swipeOpen: unknown = undefined;
  protected pullState: { y: number; dy: number } | null = null;
  protected refreshing = false;
  // keyboard reorder
  protected grabbed: { key: unknown; from: number; to: number } | null = null;
  // accessibility: live regions, announcements, fallbacks, print
  protected liveTimer: ReturnType<typeof setTimeout> | undefined;
  protected positionTimer: ReturnType<typeof setTimeout> | undefined;
  protected loadActive = 0;
  protected loadedSince = 0;
  protected loadStartLength = 0;
  protected lastAriaTotal: number | undefined;
  protected didDefault = false;
  protected quiet = false;
  protected refocus = -1;
  protected mql: MediaQueryList | null = null;
  protected printing = false;
  protected printScroll = 0;
  protected found = 0;
  protected interactive = false;
  protected autoIndex = false;
  protected indexOrder = new Map<string, number>();
  protected readonly i18nSeen = new Set<string>();
  protected lastDir: 'ltr' | 'rtl' = 'ltr';
  protected dirWatch: MutationObserver | null = null;

  protected abstract sourceOptions(): VirtualScrollerSourceOptions;
  protected abstract loadStarted(): void;
  protected abstract loadFailed(): void;
  protected abstract loadEnded(count: number): void;

  /** The options, events and repaint that a block loader is built with. */
  protected sourceWiring(): ConstructorParameters<typeof VirtualScrollerSource> {
    return [
      () => this.sourceOptions(),
      (name, detail) => {
        this.send(name, detail);
        if (name === 'requeststart') this.loadStarted();
        if (name === 'rangefailed') this.loadFailed();
        if (name === 'requestend') {
          const span = detail as { start: number; end: number };
          this.loadEnded(Math.max(0, span.end - span.start));
        }
        if (name === 'rangefailed' && !this.src.done)
          this.send('sourceerror', detail);
      },
      () => this.requestUpdate(),
    ];
  }
}
