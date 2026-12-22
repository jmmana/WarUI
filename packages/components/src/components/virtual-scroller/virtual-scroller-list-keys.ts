import { virtualScrollerEditable } from './virtual-scroller-a11y.js';
import { virtualScrollerGroupId } from './virtual-scroller-groups.js';
import { VirtualScrollerLifecycle } from './virtual-scroller-lifecycle.js';

type VirtualScrollerKeys = {
  forward: string;
  back: string;
  down: string;
  up: string;
};

/** Keyboard navigation of the list. */
export abstract class VirtualScrollerListKeys extends VirtualScrollerLifecycle {
  protected readonly onKey = (event: KeyboardEvent): void => {
    this.interrupt();
    if (virtualScrollerEditable(event.target)) return;
    const last = this.totalItems - 1;
    if (this.handleEdgeKey(event, last)) return;
    const vertical = this.vertical;
    const page =
      this.pageStep === 'viewport'
        ? Math.max(1, Math.floor(this.viewportSize / this.itemSize) - 1)
        : Math.max(1, this.pageStep);
    const here =
      this.activeIndex < 0 ? this.rangeOf().visibleStart : this.activeIndex;
    if (this.interactKey(event, here)) return;
    const lanes = this.laneCount;
    const forward = this.rtl && !vertical ? 'ArrowLeft' : 'ArrowRight';
    const back = this.rtl && !vertical ? 'ArrowRight' : 'ArrowLeft';
    const keys = { forward, back, down: vertical ? 'ArrowDown' : forward, up: vertical ? 'ArrowUp' : back };
    const moves = this.getKeyMoves(keys, here, page, last);
    if (this.handleRowKey(event, here)) return;
    let next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    next = this.getKeyNext(event, keys, here, next);
    const target = this.getKeyTarget(event, here, next);
    if (target < 0) return;
    this.applyKeyTarget(event, here, target);
  };

  /** Position shortcut and feed exit keys; true when nothing else applies. */
  protected handleEdgeKey(event: KeyboardEvent, last: number): boolean {
    if (last >= 0 && this.matchesShortcut(event)) {
      event.preventDefault();
      this.speakPosition();
      return true;
    }
    if (last < 0 || !this.keyboardNavigation) return true;
    if (
      this.role === 'feed' &&
      event.ctrlKey &&
      (event.key === 'End' || event.key === 'Home')
    ) {
      event.preventDefault();
      this.leaveFeed(event.key === 'End' ? 1 : -1);
      return true;
    }
    return false;
  }

  /** The target index of each navigation key. */
  protected getKeyMoves(
    keys: VirtualScrollerKeys,
    here: number,
    page: number,
    last: number,
  ): Record<string, number> {
    const vertical = this.vertical;
    const lanes = this.laneCount;
    const { forward, back } = keys;
    const moves: Record<string, number> =
      lanes > 1
        ? {
            [vertical ? 'ArrowDown' : forward]: here + lanes,
            [vertical ? 'ArrowUp' : back]: here - lanes,
            [vertical ? forward : 'ArrowDown']: here + 1,
            [vertical ? back : 'ArrowUp']: here - 1,
          }
        : {
            [vertical ? 'ArrowDown' : forward]: here + 1,
            [vertical ? 'ArrowUp' : back]: here - 1,
          };
    Object.assign(moves, {
      PageDown: here + page,
      PageUp: here - page,
      Home: 0,
      End: last,
    });
    if (this.role === 'feed')
      Object.assign(moves, { PageDown: here + 1, PageUp: here - 1 });
    return moves;
  }

  /** Group and tree keys on a row; true when the key was used. */
  protected handleRowKey(event: KeyboardEvent, here: number): boolean {
    if (this.rows) {
      const row = this.rows[here];
      const headers = this.rows
        .map((r, i) => (r.kind === 'header' ? i : -1))
        .filter((i) => i >= 0);
      let jump: number | undefined;
      if (event.ctrlKey && event.key === 'ArrowDown')
        jump = headers.find((i) => i > here);
      else if (event.ctrlKey && event.key === 'ArrowUp')
        jump = [...headers].reverse().find((i) => i < here);
      else if (
        this.tree &&
        row?.hasChildren &&
        event.key === 'ArrowRight' &&
        !row.expanded
      ) {
        event.preventDefault();
        this.toggleNode(row.key, true);
        return true;
      } else if (this.tree && event.key === 'ArrowLeft' && row) {
        event.preventDefault();
        if (row.expanded) {
          this.toggleNode(row.key, false);
          return true;
        }
        const parent = row.path.at(-1);
        const at = this.rows.findIndex((r) => r.key === parent);
        if (at >= 0) jump = at;
      } else if (
        (event.key === 'Enter' || event.key === ' ') &&
        row?.kind === 'header' &&
        this.collapsible
      ) {
        event.preventDefault();
        this.toggleGroup(virtualScrollerGroupId(row.path));
        return true;
      }
      if (jump !== undefined) {
        event.preventDefault();
        this.activeIndex = jump;
        void this.scrollToIndex(jump, this.keyAlign());
        return true;
      }
    }
    return false;
  }

  /** Adjusts a key target for viewport paging and wrapping. */
  protected getKeyNext(
    event: KeyboardEvent,
    keys: VirtualScrollerKeys,
    here: number,
    next: number,
  ): number {
    const last = this.totalItems - 1;
    const lanes = this.laneCount;
    if (
      this.pageStep === 'viewport' &&
      this.role !== 'feed' &&
      (event.key === 'PageDown' || event.key === 'PageUp') &&
      this.viewportSize > 0
    ) {
      const edge =
        this.offsetOf(here) +
        (event.key === 'PageDown' ? this.viewportSize : -this.viewportSize);
      const at = this.findIndexAtOffset(Math.max(0, edge));
      next =
        event.key === 'PageDown'
          ? Math.max(here + 1, at - 1)
          : Math.min(here - 1, at);
    }
    if (this.wrapNavigation && lanes <= 1) {
      const step =
        event.key === keys.down
          ? 1
          : event.key === keys.up
            ? -1
            : 0;
      if (step > 0 && next > last) next = 0;
      else if (step < 0 && next < 0) next = last;
    }
    return next;
  }

  /** The clamped, enabled target; -1 when there is none. */
  protected getKeyTarget(
    event: KeyboardEvent,
    here: number,
    next: number,
  ): number {
    const last = this.totalItems - 1;
    let target = Math.max(0, Math.min(last, next));
    if (this.disabledBehavior === 'skip-focus' && this.itemDisabled) {
      const step: 1 | -1 =
        event.key === 'Home'
          ? 1
          : event.key === 'End'
            ? -1
            : target >= here
              ? 1
              : -1;
      const found = this.nextEnabled(target, step);
      if (found < 0) return -1;
      target = found;
    }
    return target;
  }

  /** Moves selection, scroll, focus and announcement to the target. */
  protected applyKeyTarget(
    event: KeyboardEvent,
    here: number,
    target: number,
  ): void {
    this.activeIndex = target;
    this.setFocus(target);
    if (event.shiftKey && this.selectionMode === 'multiple') {
      this.anchorKey ??= this.keyOf(here);
      this.selectRange(this.anchorKey, this.keyOf(target));
    }
    const arrived = this.scrollToIndex(this.activeIndex, this.keyAlign());
    if (
      this.announcePosition === 'on-focus-jump' &&
      ['Home', 'End', 'PageUp', 'PageDown'].includes(event.key)
    )
      void arrived.then(() => this.speakPosition());
    if (this.focusOnArrive || this.focusModel === 'roving') {
      this.focusIndex = this.activeIndex;
      this.requestUpdate();
      void arrived
        .then(() => this.updateComplete)
        .then(() =>
          this.renderRoot
            .querySelector<HTMLElement>(`[data-index="${this.activeIndex}"]`)
            ?.focus({ preventScroll: true }),
        );
    }
    this.speak(
      this.messages?.position
        ? this.messages.position
            .replace('{index}', String(this.activeIndex + 1))
            .replace('{count}', String(this.totalItems))
        : `Item ${this.activeIndex + 1} of ${this.totalItems}`,
      'verbose',
    );
  }

  protected abstract interactKey(event: KeyboardEvent, here: number): boolean;
  protected abstract matchesShortcut(event: KeyboardEvent): boolean;
  protected abstract speakPosition(): void;
  protected abstract leaveFeed(direction: 1 | -1): void;
  abstract toggleNode(key: unknown, open?: boolean): void;
  abstract toggleGroup(key: unknown, expanded?: boolean): void;
  protected abstract keyAlign(): 'auto' | 'center' | 'start';
  protected abstract nextEnabled(from: number, step: 1 | -1): number;
  protected abstract setFocus(index: number): void;
  abstract selectRange(from: unknown, to: unknown, add?: boolean): void;
  protected abstract speak(message: string, level?: 'minimal' | 'normal' | 'verbose'): void;
}
