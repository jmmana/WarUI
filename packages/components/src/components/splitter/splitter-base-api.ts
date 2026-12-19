import { SplitterBaseLifecycle } from './splitter-base-lifecycle.js';
import type { WarSplitterLimits } from './splitter-model.js';
import type { WarSplitterCause, WarSplitterLayout, WarSplitterState, WarSplitterBreakpoint, Info } from './splitter-types.js';
import { getSplitterHost } from './splitter-host.js';
import { collect, ordered, shown, rule, drawer, currentOrientation, total, dividerSize, rem, limitsFor, specs, compute, paneCount, getLayout, getState, setLayout, write, setSizes, resizePane, reset, equalize, applyPreset } from './splitter-layout.js';
import { collapse, expand, toggle, announceCollapse, close, reopen, maximize, unmaximize, movePane, checkpoint, canUndo, canRedo, undo, redo, focusPane, toggleDrawer, clearSaved, persist, share, paneName } from './splitter-actions.js';
import { dock, leaveStack, activateTab, floating, float, moveFloat, unfloat, stackOf, stepPane } from './splitter-docking.js';
import { specsFrom, moved, apply, collapseByDrag, nudge, locked, point, onPointerDown, onPointerMove, onPointerUp, endDrag, onKeydown, onDblClick } from './splitter-drag.js';
import { syncScroll, keyboardInset, followKeyboard, measure, autoCollapse, stampLazy, reportSizes } from './splitter-lifecycle.js';
import { basis, pane } from './splitter-pane-render.js';
import { valueOf, divider } from './splitter-render.js';

/** API pública de layout, tamaños, colapso, historial, dock y ventanas flotantes de `WarSplitter`. */
export class SplitterBaseApi extends SplitterBaseLifecycle {
  private collect(): void { collect(getSplitterHost(this)); }

  private get ordered(): Info[] { return ordered(getSplitterHost(this)); }

  /** Panes that take part in the layout, in screen order. */
  private get shown(): Info[] { return shown(getSplitterHost(this)); }

  private get rule(): WarSplitterBreakpoint { return rule(getSplitterHost(this)); }

  private get drawer(): boolean { return drawer(getSplitterHost(this)); }

  /** The orientation in use after `auto`, stacking and breakpoints. */
  get currentOrientation(): 'horizontal' | 'vertical' { return currentOrientation(getSplitterHost(this)); }

  private get total(): number { return total(getSplitterHost(this)); }

  private get dividerSize(): number { return dividerSize(getSplitterHost(this)); }

  private get rem(): number { return rem(getSplitterHost(this)); }

  private limitsFor(list: Info[]): WarSplitterLimits[] { return limitsFor(getSplitterHost(this), list); }

  private specs(list: Info[]): (string | undefined)[] { return specs(getSplitterHost(this), list); }

  private compute(): void { compute(getSplitterHost(this)); }

  /** Number of panes, closed ones included. */
  get paneCount(): number { return paneCount(getSplitterHost(this)); }

  getLayout(): WarSplitterLayout { return getLayout(getSplitterHost(this)); }

  getState(): WarSplitterState { return getState(getSplitterHost(this)); }

  /** Applies a saved layout. */
  setLayout(layout: Partial<WarSplitterLayout>, cause: WarSplitterCause = 'api',): boolean { return setLayout(getSplitterHost(this), layout, cause); }

  private write(layout: WarSplitterLayout): void { write(getSplitterHost(this), layout); }

  /** Sizes by pane, for example `['30%', '70%']`. */
  setSizes(sizes: string[], cause: WarSplitterCause = 'api'): boolean { return setSizes(getSplitterHost(this), sizes, cause); }

  resizePane(key: number, size: string): boolean { return resizePane(getSplitterHost(this), key, size); }

  /** Returns to `default-sizes`, or to the sizes of the markup. */
  reset(): void { reset(getSplitterHost(this)); }

  equalize(): void { equalize(getSplitterHost(this)); }

  applyPreset(name: string): boolean { return applyPreset(getSplitterHost(this), name); }

  collapse(key: number, cause: WarSplitterCause = 'api'): boolean { return collapse(getSplitterHost(this), key, cause); }

  expand(key: number, cause: WarSplitterCause = 'api'): boolean { return expand(getSplitterHost(this), key, cause); }

  toggle(key: number, cause: WarSplitterCause = 'api'): boolean { return toggle(getSplitterHost(this), key, cause); }

  private announceCollapse(key: number, collapsed: boolean): void { announceCollapse(getSplitterHost(this), key, collapsed); }

  close(key: number): boolean { return close(getSplitterHost(this), key); }

  reopen(key: number): boolean { return reopen(getSplitterHost(this), key); }

  maximize(key: number): void { maximize(getSplitterHost(this), key); }

  unmaximize(): void { unmaximize(getSplitterHost(this)); }

  /** Moves the pane at screen position `from` to position `to`. */
  movePane(from: number, to: number): boolean { return movePane(getSplitterHost(this), from, to); }

  private checkpoint(): void { checkpoint(getSplitterHost(this)); }

  get canUndo(): boolean { return canUndo(getSplitterHost(this)); }

  get canRedo(): boolean { return canRedo(getSplitterHost(this)); }

  undo(): boolean { return undo(getSplitterHost(this)); }

  redo(): boolean { return redo(getSplitterHost(this)); }

  /** Moves focus into a pane. */
  focusPane(key: number): void { focusPane(getSplitterHost(this), key); }

  toggleDrawer(open = !getSplitterHost(this).drawerOpen): void { toggleDrawer(getSplitterHost(this), open); }

  /** Forgets the saved layout. */
  clearSaved(): void { clearSaved(getSplitterHost(this)); }

  private persist(): void { persist(getSplitterHost(this)); }

  private share(cause: WarSplitterCause): void { share(getSplitterHost(this), cause); }

  private paneName(key: number): string { return paneName(getSplitterHost(this), key); }

  /** Writes pixel sizes back as sizes: fixed ones in px, others in %. */
  private specsFrom(pixels: number[], list: Info[]): string[] { return specsFrom(getSplitterHost(this), pixels, list); }

  private moved(start: number[], divider: number, delta: number, list: Info[],): number[] { return moved(getSplitterHost(this), start, divider, delta, list); }

  private apply(pixels: number[], cause: WarSplitterCause): boolean { return apply(getSplitterHost(this), pixels, cause); }

  /** Collapses the pane next to a divider that was pushed past it. */
  private collapseByDrag(start: number[], divider: number, delta: number,): number { return collapseByDrag(getSplitterHost(this), start, divider, delta); }

  /** Moves a divider by a number of pixels, as the keyboard does. */
  nudge(divider: number, delta: number, cause: WarSplitterCause = 'api',): boolean { return nudge(getSplitterHost(this), divider, delta, cause); }

  private locked(divider: number): boolean { return locked(getSplitterHost(this), divider); }

  private point(event: PointerEvent): number { return point(getSplitterHost(this), event); }

  private onPointerDown(event: PointerEvent, divider: number): void { onPointerDown(getSplitterHost(this), event, divider); }

  private onPointerMove(event: PointerEvent): void { onPointerMove(getSplitterHost(this), event); }

  private onPointerUp(event: PointerEvent): void { onPointerUp(getSplitterHost(this), event); }

  private endDrag(cancelled: boolean): void { endDrag(getSplitterHost(this), cancelled); }

  private onKeydown(event: KeyboardEvent, divider: number): void { onKeydown(getSplitterHost(this), event, divider); }

  private onDblClick(divider: number): void { onDblClick(getSplitterHost(this), divider); }

  /** Panes marked with the same `data-sync` scroll together. */
  private syncScroll(event: Event): void { syncScroll(getSplitterHost(this), event); }

  /** Space the on-screen keyboard takes from the bottom of the layout viewport. */
  keyboardInset(): number { return keyboardInset(getSplitterHost(this)); }

  private followKeyboard(): void { followKeyboard(getSplitterHost(this)); }

  /** Reads the size of the element and adapts the layout to it. */
  measure(): void { measure(getSplitterHost(this)); }

  private autoCollapse(): void { autoCollapse(getSplitterHost(this)); }

  /** Fills `data-lazy` panes from their template once they have room. */
  private stampLazy(): void { stampLazy(getSplitterHost(this)); }

  private reportSizes(): void { reportSizes(getSplitterHost(this)); }

  private valueOf(divider: number): number { return valueOf(getSplitterHost(this), divider); }

  /**
   * Before the container is measured (server HTML, first client frame) a pane
   * takes a share of the container, so the layout is right without any browser
   * measurement and does not jump when the real pixel sizes arrive.
   */
  private basis(size: number): string { return basis(getSplitterHost(this), size); }

  /**
   * Docks `key` on `target`. `start` and `end` put it before or after the
   * target as its own pane, `tab` stacks it behind the target.
   */
  dock(key: number, target: number, zone: 'start' | 'end' | 'tab'): boolean { return dock(getSplitterHost(this), key, target, zone); }

  private leaveStack(key: number): void { leaveStack(getSplitterHost(this), key); }

  /** Shows the tab `key` of its stack and hides the rest of the stack. */
  activateTab(key: number): boolean { return activateTab(getSplitterHost(this), key); }

  /** Panes currently floating, with their position. */
  get floating(): { pane: number; x: number; y: number }[] { return floating(getSplitterHost(this)); }

  /** Detaches a pane into a floating window that keeps its position. */
  float(key: number, x = 24, y = 24): boolean { return float(getSplitterHost(this), key, x, y); }

  /** Moves a floating pane. */
  moveFloat(key: number, x: number, y: number): void { moveFloat(getSplitterHost(this), key, x, y); }

  /** Returns a floating pane to the place it came from. */
  unfloat(key: number): boolean { return unfloat(getSplitterHost(this), key); }

  private stackOf(key: number): number[] { return stackOf(getSplitterHost(this), key); }

  private stepPane(key: number, by: number): void { stepPane(getSplitterHost(this), key, by); }
}
