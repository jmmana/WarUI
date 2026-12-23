import { record, getStats, resetStats, replay, undo, redo, writeUrl, readUrl } from './window-state.js';
import { getWindowHost } from './window-host.js';
import { type WarWindowBounds } from './window-geometry.js';
import { popout, popin, safeSrc, present, dismiss, animateIn, load, retry, destroyContent } from './window-visibility.js';
import { layoutDock } from './window-bounds.js';
import { type WarWindowCause, type WarWindowState } from './window-types.js';
import { minimize, maximize, restore, fullscreen, changeState, syncState, syncVisibility, focus, bringToFront, sendToBack, bringForward, sendBackward, active, setActive, setLayerIndex, onActivate, syncModal, release, syncParent, transfer, groupMembers, select, detach, syncGroup } from './window-stacking.js';
import { startKeyboard } from './window-keyboard.js';
import { WindowLayoutBase } from './window-base-layout.js';
import type { WarWindow } from './war-window.js';

/** Holds the history, content, state, stacking and group members of the window. */
export class WindowControlBase extends WindowLayoutBase {
  protected record(name: string): void { record(getWindowHost(this), name); }

  /** Local counters of what the user did; nothing is ever sent anywhere. */
  getStats(): Record<string, number> { return getStats(getWindowHost(this)); }

  resetStats(): void { resetStats(getWindowHost(this)); }

  protected replaying = false;

  protected replay(from: WarWindowBounds[], to: WarWindowBounds[]): boolean { return replay(getWindowHost(this), from, to); }

  /** Steps back one move or resize, or reopens a window closed by the user. */
  undo(): boolean { return undo(getWindowHost(this)); }

  redo(): boolean { return redo(getWindowHost(this)); }

  /** Moves the content into a real browser window; false when blocked. */
  popout(): boolean { return popout(getWindowHost(this)); }

  popin(): void { popin(getWindowHost(this)); }

  protected writeUrl(open: boolean): void { writeUrl(getWindowHost(this), open); }

  protected readUrl(): void { readUrl(getWindowHost(this)); }

  protected layoutDock(): void { layoutDock(getWindowHost(this)); }

  /** The address `src` is allowed to load, or `''`. */
  protected get safeSrc(): string { return safeSrc(getWindowHost(this)); }

  protected present(cause: WarWindowCause): void { present(getWindowHost(this), cause); }

  protected dismiss(cause: WarWindowCause): void { dismiss(getWindowHost(this), cause); }

  protected animateIn(): void { animateIn(getWindowHost(this)); }

  protected async load(cause: WarWindowCause): Promise<void> { return load(getWindowHost(this), cause); }

  retry(): void { retry(getWindowHost(this)); }

  protected destroyContent(): void { destroyContent(getWindowHost(this)); }

  minimize(cause: WarWindowCause = 'programmatic'): void { minimize(getWindowHost(this), cause); }

  maximize(cause: WarWindowCause = 'programmatic'): void { maximize(getWindowHost(this), cause); }

  restore(cause: WarWindowCause = 'programmatic'): void { restore(getWindowHost(this), cause); }

  /** Fills the screen, using the Fullscreen API where the browser allows it. */
  fullscreen(cause: WarWindowCause = 'programmatic'): void { fullscreen(getWindowHost(this), cause); }

  protected changeState(next: WarWindowState, cause: WarWindowCause): void { changeState(getWindowHost(this), next, cause); }

  protected syncState(cause: WarWindowCause): void { syncState(getWindowHost(this), cause); }

  protected syncVisibility(): void { syncVisibility(getWindowHost(this)); }

  override focus(options?: FocusOptions): void { focus(getWindowHost(this), options); }

  bringToFront(): void { bringToFront(getWindowHost(this)); }

  sendToBack(): void { sendToBack(getWindowHost(this)); }

  bringForward(): void { bringForward(getWindowHost(this)); }

  sendBackward(): void { sendBackward(getWindowHost(this)); }

  /** Whether this is the front window. */
  get active(): boolean { return active(getWindowHost(this)); }

  /** @internal Called by the window manager. */
  setActive(active: boolean): void { setActive(getWindowHost(this), active); }

  /** @internal Called by the window manager. */
  setLayerIndex(index: number): void { setLayerIndex(getWindowHost(this), index); }

  protected readonly onActivate = (): void => onActivate(getWindowHost(this));

  /** Makes everything outside a modal inert; a child blocks only its parent. */
  protected syncModal(): void { syncModal(getWindowHost(this)); }

  protected release(): void { release(getWindowHost(this)); }

  protected syncParent(): void { syncParent(getWindowHost(this)); }

  /** Moves the window into another container, keeping its state. */
  transfer(to: Element): boolean { return transfer(getWindowHost(this), to); }

  /** Windows that share this window's `group`, this one included. */
  groupMembers(): WarWindow[] { return groupMembers(getWindowHost(this)); }

  /** Shows this window as the visible tab of its group. */
  select(): void { select(getWindowHost(this)); }

  /** Leaves the group and floats beside it. */
  detach(): void { detach(getWindowHost(this)); }

  protected syncGroup(): void { syncGroup(getWindowHost(this)); }

  /** Enters keyboard move or resize mode. */
  startKeyboard(mode: 'move' | 'resize'): void { startKeyboard(getWindowHost(this), mode); }
}
