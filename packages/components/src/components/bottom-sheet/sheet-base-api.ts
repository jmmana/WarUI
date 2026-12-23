import { SheetBaseInteraction } from './sheet-base-interaction.js';
import type { WarBottomSheetDetent } from './sheet-geometry.js';
import type { WarBottomSheetState, WarBottomSheetReason, WarBottomSheetOutcome, WarBottomSheetResult, WarBottomSheetSnapResult } from './sheet-types.js';
import { getBottomSheetHost } from './sheet-host.js';
import { getState, getDetents, getHeight, getSessionId, getStackDepth, openSheet, closeSheet, toggleSheet, renderValue, closeValue, openForResult, isCompleteWith, getSnapshot, getSnapTo, updateValue, updateBodyTo, applyValue, isBack, isNext, isSkip, handleValue, isExtendSession, applyPreference } from './sheet-api.js';
import './sheet-layout.js';

/** API pública de apertura, cierre, snap, resultados y navegación de paneles de `WarBottomSheet`. */
export class SheetBaseApi extends SheetBaseInteraction {
  /** Lifecycle state; mirrored on `data-war-state`. */
  get state(): WarBottomSheetState { return getState(getBottomSheetHost(this)); }

  /** Resolved detents in ascending height. */
  get detents(): WarBottomSheetDetent[] { return getDetents(getBottomSheetHost(this)); }

  /** Height of the surface at rest, in pixels. */
  get height(): number { return getHeight(getBottomSheetHost(this)); }

  /** Increases with every opening. */
  get sessionId(): number { return getSessionId(getBottomSheetHost(this)); }

  /** Number of open sheets below and including this one; 0 when closed. */
  get stackDepth(): number { return getStackDepth(getBottomSheetHost(this)); }

  openSheet(reason: WarBottomSheetReason = 'programmatic',): Promise<WarBottomSheetOutcome> { return openSheet(getBottomSheetHost(this), reason); }

  closeSheet(reason: WarBottomSheetReason = 'programmatic',): Promise<WarBottomSheetOutcome> { return closeSheet(getBottomSheetHost(this), reason); }

  toggleSheet(reason: WarBottomSheetReason = 'programmatic',): Promise<WarBottomSheetOutcome> { return toggleSheet(getBottomSheetHost(this), reason); }

  /** Same as `openSheet`. */
  show(reason?: WarBottomSheetReason): Promise<WarBottomSheetOutcome> { return renderValue(getBottomSheetHost(this), reason); }

  /** Same as `closeSheet`. */
  hide(reason?: WarBottomSheetReason): Promise<WarBottomSheetOutcome> { return closeValue(getBottomSheetHost(this), reason); }

  /** Opens a new session and resolves when it ends. */
  openForResult(data?: unknown): Promise<WarBottomSheetResult> { return openForResult(getBottomSheetHost(this), data); }

  /** Ends the session with a value. A stale `sessionId` is ignored. */
  completeWith(value: unknown, sessionId = getBottomSheetHost(this).session): boolean { return isCompleteWith(getBottomSheetHost(this), value, sessionId); }

  /** Independent copy of the session id and `sessionData`. */
  snapshot(): { sessionId: number; data: unknown } { return getSnapshot(getBottomSheetHost(this)); }

  /** Moves to a detent by id or ascending index. */
  snapTo(target: string | number): WarBottomSheetSnapResult { return getSnapTo(getBottomSheetHost(this), target); }

  /** Recomputes detents after the application changed something external. */
  refresh(): void { updateValue(getBottomSheetHost(this)); }

  /** Scrolls the body to an offset or to `data-war-marker` / `id`. */
  scrollBodyTo(target: number | string): boolean { return updateBodyTo(getBottomSheetHost(this), target); }

  /** Shows another `data-war-panel`; `back()` returns. */
  push(panel: string): boolean { return applyValue(getBottomSheetHost(this), panel); }

  back(): boolean { return isBack(getBottomSheetHost(this)); }

  /** Validates the fields of the current panel and moves to the next one. */
  next(): boolean { return isNext(getBottomSheetHost(this)); }

  /** Moves past a panel marked `data-war-skippable` without validating it. */
  skip(): boolean { return isSkip(getBottomSheetHost(this)); }

  /** Marks the sheet pending until `work` settles; failures become `error`. */
  async run<T>(work: () => Promise<T>): Promise<T | undefined> { return handleValue<T>(getBottomSheetHost(this), work); }

  /** Pushes the session deadline back. Returns false once expired. */
  extendSession(milliseconds: number): boolean { return isExtendSession(getBottomSheetHost(this), milliseconds); }

  /** Forgets the stored detent of `storage-key`. */
  resetPreference(): void { applyPreference(getBottomSheetHost(this)); }
}
