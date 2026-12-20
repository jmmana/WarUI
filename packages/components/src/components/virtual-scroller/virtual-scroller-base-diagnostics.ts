import * as perfKit from './virtual-scroller-perf.js';
import { handleImportDebugSnapshot, handleCopyDiagnostics } from './virtual-scroller-dev-snapshot.js';
import { getVirtualScrollerHost } from './virtual-scroller-host.js';
import { type WarVirtualScrollerScrollOptions } from './virtual-scroller-scroll.js';
import { getScrollInsetStart, setScrollInsetStart, getScrollInsetEnd, setScrollInsetEnd, handleViewResize, handleNotifyContainer } from './virtual-scroller-viewport-metrics.js';
import { getScrollElement } from './virtual-scroller-scroll-target.js';
import { getCapabilities, getBlankRatio, getScrollWrites } from './virtual-scroller-capabilities.js';
import { VirtualScrollerThemeEnvironmentBase } from './virtual-scroller-base-theme-environment.js';

/** Holds the diagnostics behavior of the virtual scroller. */
export abstract class VirtualScrollerDiagnosticsBase extends VirtualScrollerThemeEnvironmentBase {


  /** Rebuilds the state of a snapshot; items become plain placeholders. */
  importDebugSnapshot(data: unknown): void { handleImportDebugSnapshot(getVirtualScrollerHost(this), data); }

  private targetKind: 'element' | 'window' | 'parent' = 'element';

  private targetEl: HTMLElement | null = null;

  private targetSize = 0;

  private targetDirty = true;

  private targetCleanup: (() => void) | null = null;

  private targetWarned = false;

  private envListeners: perfKit.WarVirtualScrollerListenerInfo[] = [];

  private visible = true;

  private queuedJump: {
    index: number;
    options: WarVirtualScrollerScrollOptions;
  } | null = null;

  private containerW = 0;

  private containerH = 0;

  private resizeTimer: ReturnType<typeof setTimeout> | undefined;

  private hostWatch: ResizeObserver | null = null;

  private reachedEnd = false;

  private breakpoint: number | null = null;

  private orientationNow = '';

  private dprWatch: { query: MediaQueryList; handler: () => void } | null =
    null;

  private scrollWrites = 0;

  private blankFrames = 0;

  private checkedFrames = 0;

  private fallbackSeen = new Set<string>();

  private savedOffset: number | null = null;

  private hydrated = true;

  private didHydrate = false;

  private boundaryWheel: ((event: WheelEvent) => void) | null = null;

  private lastRenderMode = 'virtual';

  private staticTruncated = false;

  /** The space at the start that a sticky header or overlay covers. */
  get scrollInsetStart(): number { return getScrollInsetStart(getVirtualScrollerHost(this)); }

  set scrollInsetStart(value: number) { setScrollInsetStart(getVirtualScrollerHost(this), value); }

  /** The space at the end that a fixed overlay covers. */
  get scrollInsetEnd(): number { return getScrollInsetEnd(getVirtualScrollerHost(this)); }

  set scrollInsetEnd(value: number) { setScrollInsetEnd(getVirtualScrollerHost(this), value); }

  /** The element that scrolls: the viewport, the window or the parent. */
  getScrollElement(): Element | Window | null { return getScrollElement(getVirtualScrollerHost(this)); }

  private readonly onViewResize = (): void => handleViewResize(getVirtualScrollerHost(this));

  /** Called by the observer with the new size of the container. */
  notifyContainer(size: { width: number; height: number }): void { handleNotifyContainer(getVirtualScrollerHost(this), size); }

  /** What the environment offers, one flag per API the component uses. */
  getCapabilities(): Record<string, boolean> { return getCapabilities(getVirtualScrollerHost(this)); }

  /** Plain JSON for a bug report: no user data, nothing is sent anywhere. */
  async copyDiagnostics(): Promise<string> { return handleCopyDiagnostics(getVirtualScrollerHost(this)); }

  /** Share of checked frames in which a visible row was not mounted. */
  getBlankRatio(): number { return getBlankRatio(getVirtualScrollerHost(this)); }

  /** How many times the scroller itself wrote a scroll position. */
  getScrollWrites(): number { return getScrollWrites(getVirtualScrollerHost(this)); }

  private perfEvents = 0;

  private perfRenders = 0;
}
