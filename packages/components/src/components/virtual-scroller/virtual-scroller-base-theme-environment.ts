import * as devKit from './virtual-scroller-dev.js';
import { toggleAll } from './virtual-scroller-selection.js';
import { getVirtualScrollerHost } from './virtual-scroller-host.js';
import { handleSearchInput } from './virtual-scroller-search.js';
import { handleTrackValue } from './virtual-scroller-rendering-shell.js';
import { handleViewportClick, handleClick } from './virtual-scroller-click-handling.js';
import { getResolvedTheme, getResolvedScrollbar } from './virtual-scroller-theming.js';
import { handleScrollEnd, getLastBulkMs, handleTransitionStart, handleTransitionEnd } from './virtual-scroller-scroll-tracking.js';
import { handleResizeEntries } from './virtual-scroller-measure-phases.js';
import { type WarVirtualScrollerRange } from './virtual-scroller-public-types.js';
import { handleDevWarn } from './virtual-scroller-dev-diagnostics.js';
import { getSizeCacheSnapshot, handleResetSizeCache } from './virtual-scroller-size-cache.js';
import { formatExportDebugSnapshot } from './virtual-scroller-dev-snapshot.js';
import { VirtualScrollerAnnouncePrintBase } from './virtual-scroller-base-announce-print.js';

/** Holds the theme environment behavior of the virtual scroller. */
export abstract class VirtualScrollerThemeEnvironmentBase extends VirtualScrollerAnnouncePrintBase {


  private readonly toggleAll = (): void => toggleAll(getVirtualScrollerHost(this));

  private readonly onSearchInput = (event: Event): void => handleSearchInput(getVirtualScrollerHost(this), event);

  private readonly onTrack = (event: PointerEvent): void => handleTrackValue(getVirtualScrollerHost(this), event);

  private didName = false;

  private readonly onViewportClick = (event: MouseEvent): void => handleViewportClick(getVirtualScrollerHost(this), event);

  private readonly onClick = (event: MouseEvent): void => handleClick(getVirtualScrollerHost(this), event);

  private flagScrolling = false;

  private flagTimer: ReturnType<typeof setTimeout> | undefined;

  private appliedTokens = new Set<string>();

  private ownedClasses = new WeakMap<Element, string[]>();

  private lastTheme = '';

  private lastFallback = '';

  private lastDensityName = '';

  private autoItemSize: number | null = null;

  private densityTouched = false;

  private warnedStyle = new Set<string>();

  private errorRetries = 0;

  /** The theme in effect: `auto` resolves through prefers-color-scheme. */
  get resolvedTheme(): 'light' | 'dark' | 'high-contrast' { return getResolvedTheme(getVirtualScrollerHost(this)); }

  /** The scrollbar in effect after the native fallback is applied. */
  get resolvedScrollbar(): 'native' | 'overlay' { return getResolvedScrollbar(getVirtualScrollerHost(this)); }

  private readonly onScrollEnd = (): void => handleScrollEnd(getVirtualScrollerHost(this));

  private lastBulkMs = 0;

  private bulkAnchor: { key: unknown; screen: number; after: number } | null =
    null;

  private staleKeys = new Set<unknown>();

  private transitions = 0;

  private heldResizes = new Map<number, number>();

  private transitionFallback: ReturnType<typeof setTimeout> | undefined;

  /** How long the last expand-all or collapse-all took. */
  getLastBulkMs(): number { return getLastBulkMs(getVirtualScrollerHost(this)); }

  private readonly onTransitionStart = (): void => handleTransitionStart(getVirtualScrollerHost(this));

  private readonly onTransitionEnd = (): void => handleTransitionEnd(getVirtualScrollerHost(this));

  /** Called by the resize observer, and by tests that have no observer. */
  handleResizeEntries(batch: [number, number][]): void { handleResizeEntries(getVirtualScrollerHost(this), batch); }

  private devOnce = new Set<string>();

  private devUnbounded = false;

  private devTimer: ReturnType<typeof setTimeout> | undefined;

  private frozen = new Map<unknown, number>();

  private sizeHistory = new Map<unknown, { size: number; at: number }[]>();

  private measuredAt = new Map<unknown, number>();

  private providerStop: (() => void) | null = null;

  private lastRangeDetail: WarVirtualScrollerRange | null = null;

  private detDone = false;

  private devWarn(code: devKit.WarDevWarningCodeName, message: string, payload: Record<string, unknown> = {}, once = false,): void { handleDevWarn(getVirtualScrollerHost(this), code, message, payload, once); }

  /** Every cached size, as a copy. */
  getSizeCacheSnapshot(): { index: number; key: unknown; size: number; source: 'measured' | 'estimated'; measuredAt: number | null; }[] { return getSizeCacheSnapshot(getVirtualScrollerHost(this)); }

  /** Forgets every measured size. */
  resetSizeCache(): void { handleResetSizeCache(getVirtualScrollerHost(this)); }

  /** The state a bug report needs; items are left out unless asked for. */
  exportDebugSnapshot(options: { includeItems?: boolean } = {},): devKit.WarDebugSnapshot { return formatExportDebugSnapshot(getVirtualScrollerHost(this), options); }
}
