import { getFocus, focusItem, getActiveDescendantId } from './virtual-scroller-focus-state.js';
import { getVirtualScrollerHost } from './virtual-scroller-host.js';
import { handleKeydown } from './virtual-scroller-keyboard.js';
import { handleContextPayload, openMenu, handleContext } from './virtual-scroller-click-handling.js';
import { handlePointerDown, handlePointerMove, handlePointerUp, closeSwipe, handleRunSwipeAction, syncRefresh, isRefreshing } from './virtual-scroller-swipe-pull.js';
import { handleDragKey, handleDropIndex, handleAccepts } from './virtual-scroller-drag-reorder.js';
import { handleAutoScrollFor, handleAutoLoop, getAutoScrollSpeed, handleAutoScrollTick } from './virtual-scroller-drag-autoscroll.js';
import { WarVirtualScroller } from './war-virtual-scroller.js';
import { VirtualScrollerSelectionFocusBase } from './virtual-scroller-base-selection-focus.js';

/** Holds the drag reorder behavior of the virtual scroller. */
export abstract class VirtualScrollerDragReorderBase extends VirtualScrollerSelectionFocusBase {


  /** The anchor of range selection and the key that has focus. */
  getFocus(): { focusedKey: unknown; anchorKey: unknown } { return getFocus(getVirtualScrollerHost(this)); }

  /** Scrolls to an item that may not be mounted and focuses it once it is. */
  async focusItem(key: unknown): Promise<void> { return focusItem(getVirtualScrollerHost(this), key); }

  /** The id of the active item, or nothing when it is not in the DOM. */
  getActiveDescendantId(): string | undefined { return getActiveDescendantId(getVirtualScrollerHost(this)); }

  /** Lets another element, such as a text input, drive the list. */
  handleKeydown(event: KeyboardEvent): void { handleKeydown(getVirtualScrollerHost(this), event); }

  private contextPayload(index: number, trigger: string, x: number, y: number, rect?: DOMRect,) { return handleContextPayload(getVirtualScrollerHost(this), index, trigger, x, y, rect); }

  private openMenu(index: number, trigger: string, x: number, y: number, native?: Event, rect?: DOMRect,): void { openMenu(getVirtualScrollerHost(this), index, trigger, x, y, native, rect); }

  private readonly onContext = (event: MouseEvent): void => handleContext(getVirtualScrollerHost(this), event);

  private readonly onPointerDown = (event: PointerEvent): void => handlePointerDown(getVirtualScrollerHost(this), event);

  private readonly onPointerMove = (event: PointerEvent): void => handlePointerMove(getVirtualScrollerHost(this), event);

  private readonly onPointerUp = (event: PointerEvent): void => handlePointerUp(getVirtualScrollerHost(this), event);

  /** Closes the open swipe row. */
  closeSwipe(): void { closeSwipe(getVirtualScrollerHost(this)); }

  /** Runs one swipe action of an open row. */
  runSwipeAction(id: string): void { handleRunSwipeAction(getVirtualScrollerHost(this), id); }

  /** Runs the refresh flow; a second call while refreshing does nothing. */
  async refresh(): Promise<void> { return syncRefresh(getVirtualScrollerHost(this)); }

  /** Whether a refresh is running. */
  get isRefreshing(): boolean { return isRefreshing(getVirtualScrollerHost(this)); }

  private readonly onDragKey = (event: KeyboardEvent): void => handleDragKey(getVirtualScrollerHost(this), event);

  private dropIndex(clientY: number, clientX = 0): number { return handleDropIndex(getVirtualScrollerHost(this), clientY, clientX); }

  private moveDrag(event: PointerEvent): void {
    const d = getVirtualScrollerHost(this).drag!;
    d.x = event.clientX;
    d.y = event.clientY;
    if (!d.started) {
      if (Math.hypot(d.x - d.x0, d.y - d.y0) <= getVirtualScrollerHost(this).dragThreshold) return;
      d.started = true;
      this.setAttribute('data-dragging', '');
      this.send('dragstart', { keys: d.keys });
      WarVirtualScroller.dragging = {
        source: (this as unknown as WarVirtualScroller),
        group: d.group,
        keys: d.keys,
      };
    }
    const target = this.listUnder(event.clientX, event.clientY);
    d.target = target;
    if (target && target !== (this as unknown as WarVirtualScroller)) {
      const accepted = handleAccepts(getVirtualScrollerHost(this), target, d);
      d.to = accepted ? target.dropIndex(event.clientY, event.clientX) : -1;
    } else if (target === (this as unknown as WarVirtualScroller))
      d.to = getVirtualScrollerHost(this).dropIndex(event.clientY, event.clientX);
    else d.to = -1;
    getVirtualScrollerHost(this).autoSpeed = handleAutoScrollFor(getVirtualScrollerHost(this), event.clientY, event.clientX);
    if (getVirtualScrollerHost(this).autoSpeed && !getVirtualScrollerHost(this).autoFrame) handleAutoLoop(getVirtualScrollerHost(this));
    this.requestUpdate();
  }

  private listUnder(x: number, y: number): WarVirtualScroller | null {
    for (const list of [(this as unknown as WarVirtualScroller), ...WarVirtualScroller.lists]) {
      const r = list.getBoundingClientRect();
      if (
        x >= r.left &&
        x <= r.right &&
        y >= r.top &&
        y <= r.bottom &&
        (r.width || r.height)
      )
        return list;
    }
    return getVirtualScrollerHost(this).drag?.group === '' ? (this as unknown as WarVirtualScroller) : null;
  }

  /** The speed, in pixels per second, near an edge: 0 inside, the maximum at the edge. */
  getAutoScrollSpeed(clientY: number, clientX = 0): number { return getAutoScrollSpeed(getVirtualScrollerHost(this), clientY, clientX); }

  /** Moves the scroll by the auto-scroll speed over the given milliseconds. */
  autoScrollTick(ms: number): void { handleAutoScrollTick(getVirtualScrollerHost(this), ms); }
}
