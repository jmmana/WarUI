import { SheetBaseInteraction } from './sheet-base-interaction.js';
import type { WarBottomSheetDetent } from './sheet-geometry.js';
import type { WarBottomSheetState, WarBottomSheetReason, WarBottomSheetOutcome, WarBottomSheetResult, WarBottomSheetSnapResult } from './sheet-types.js';
import { getBottomSheetHost } from './sheet-host.js';
import { state, detents, height, sessionId, stackDepth, openSheet, closeSheet, toggleSheet, show, hide, openForResult, completeWith, snapshot, snapTo, refresh, scrollBodyTo, push, back, next, skip, run, extendSession, resetPreference } from './sheet-api.js';
import { surface, body, rest } from './sheet-layout.js';

/** API pública de apertura, cierre, snap, resultados y navegación de paneles de `WarBottomSheet`. */
export class SheetBaseApi extends SheetBaseInteraction {
  /** Lifecycle state; mirrored on `data-war-state`. */
  get state(): WarBottomSheetState { return state(getBottomSheetHost(this)); }

  /** Resolved detents in ascending height. */
  get detents(): WarBottomSheetDetent[] { return detents(getBottomSheetHost(this)); }

  /** Height of the surface at rest, in pixels. */
  get height(): number { return height(getBottomSheetHost(this)); }

  /** Increases with every opening. */
  get sessionId(): number { return sessionId(getBottomSheetHost(this)); }

  /** Number of open sheets below and including this one; 0 when closed. */
  get stackDepth(): number { return stackDepth(getBottomSheetHost(this)); }

  openSheet(reason: WarBottomSheetReason = 'programmatic',): Promise<WarBottomSheetOutcome> { return openSheet(getBottomSheetHost(this), reason); }

  closeSheet(reason: WarBottomSheetReason = 'programmatic',): Promise<WarBottomSheetOutcome> { return closeSheet(getBottomSheetHost(this), reason); }

  toggleSheet(reason: WarBottomSheetReason = 'programmatic',): Promise<WarBottomSheetOutcome> { return toggleSheet(getBottomSheetHost(this), reason); }

  /** Same as `openSheet`. */
  show(reason?: WarBottomSheetReason): Promise<WarBottomSheetOutcome> { return show(getBottomSheetHost(this), reason); }

  /** Same as `closeSheet`. */
  hide(reason?: WarBottomSheetReason): Promise<WarBottomSheetOutcome> { return hide(getBottomSheetHost(this), reason); }

  /** Opens a new session and resolves when it ends. */
  openForResult(data?: unknown): Promise<WarBottomSheetResult> { return openForResult(getBottomSheetHost(this), data); }

  /** Ends the session with a value. A stale `sessionId` is ignored. */
  completeWith(value: unknown, sessionId = getBottomSheetHost(this).session): boolean { return completeWith(getBottomSheetHost(this), value, sessionId); }

  /** Independent copy of the session id and `sessionData`. */
  snapshot(): { sessionId: number; data: unknown } { return snapshot(getBottomSheetHost(this)); }

  /** Moves to a detent by id or ascending index. */
  snapTo(target: string | number): WarBottomSheetSnapResult { return snapTo(getBottomSheetHost(this), target); }

  /** Recomputes detents after the application changed something external. */
  refresh(): void { refresh(getBottomSheetHost(this)); }

  /** Scrolls the body to an offset or to `data-war-marker` / `id`. */
  scrollBodyTo(target: number | string): boolean { return scrollBodyTo(getBottomSheetHost(this), target); }

  /** Shows another `data-war-panel`; `back()` returns. */
  push(panel: string): boolean { return push(getBottomSheetHost(this), panel); }

  back(): boolean { return back(getBottomSheetHost(this)); }

  /** Validates the fields of the current panel and moves to the next one. */
  next(): boolean { return next(getBottomSheetHost(this)); }

  /** Moves past a panel marked `data-war-skippable` without validating it. */
  skip(): boolean { return skip(getBottomSheetHost(this)); }

  /** Marks the sheet pending until `work` settles; failures become `error`. */
  async run<T>(work: () => Promise<T>): Promise<T | undefined> { return run<T>(getBottomSheetHost(this), work); }

  /** Pushes the session deadline back. Returns false once expired. */
  extendSession(milliseconds: number): boolean { return extendSession(getBottomSheetHost(this), milliseconds); }

  /** Forgets the stored detent of `storage-key`. */
  resetPreference(): void { resetPreference(getBottomSheetHost(this)); }
}
