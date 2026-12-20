import { getNextVirtualScrollerId } from './virtual-scroller-constants.js';
import { type VirtualScrollerAxis } from './virtual-scroller-model.js';
import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import { type WarVirtualScrollerState } from './virtual-scroller-public-types.js';
import { handleKeyOf } from './virtual-scroller-physical-offsets.js';
import { getVirtualScrollerHost } from './virtual-scroller-host.js';
import { getTotalItems, getTotalKnown, handleItemAt } from './virtual-scroller-data-source.js';
import { WarKitElement } from '../../base/war-kit-element.js';

/** Holds the state behavior of the virtual scroller. */
export abstract class VirtualScrollerStateBase extends WarKitElement {


  private readonly uid = `war-vs-${getNextVirtualScrollerId()}`;

  private axis: VirtualScrollerAxis | null = null;

  private axisKey = '';

  private scrollOffset = 0;

  private lastScroll = 0;

  private lastTime = 0;

  private boost = 1;

  private settleTimer: ReturnType<typeof setTimeout> | undefined;

  private measured = new Map<unknown, number>();

  private observer: ResizeObserver | null = null;

  private keysByIndex: unknown[] = [];

  private anchor: { key: unknown; within: number } | null = null;

  private lastRange = '';

  private created = 0;

  private recycled = 0;

  private slots = new Map<number, number>();

  private pendingScroll: number | null = null;

  private focusIndex = -1;

  private hits = 0;

  private misses = 0;

  private deferred = 0;

  private lastAnchorKey: unknown = undefined;

  private lastTotal = -1;

  private corrections: { cause: string; key: unknown; delta: number }[] = [];

  private scrollCross = 0;

  private gridKey = '';

  private gridRows: VirtualAxis | null = null;

  private gridCols: VirtualAxis | null = null;

  private lastLayout = '';

  private lastFirst = 0;

  private didInitial = false;

  private lastLanes = 0;

  private inner = new Map<unknown, WarVirtualScrollerState>();

  private updates = 0;

  private lastInvalidate = -1;

  private warned = new Set<string>();

  /** The number of items in the list. */
  private keyOf(index: number): unknown { return handleKeyOf(getVirtualScrollerHost(this), index); }

  get totalItems(): number { return getTotalItems(getVirtualScrollerHost(this)); }

  /** Whether the number of items is known. */
  get totalKnown(): boolean { return getTotalKnown(getVirtualScrollerHost(this)); }

  /** The item at an index, from the array, the iterator or the loaded blocks. */
  itemAt(index: number): unknown { return handleItemAt(getVirtualScrollerHost(this), index); }
}
