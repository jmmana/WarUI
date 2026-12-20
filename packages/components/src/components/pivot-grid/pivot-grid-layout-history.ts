import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridLayoutResult } from './pivot-layout.js';

/** Executes beginLayoutUpdate for WarPivotGrid. */
export function handleBeginLayoutUpdate(host: PivotGridHost): void {
  host.layoutController.model.beginLayoutUpdate();
}

/** Executes endLayoutUpdate for WarPivotGrid. */
export function handleEndLayoutUpdate(host: PivotGridHost): WarPivotGridLayoutResult {
  return host.layoutController.model.endLayoutUpdate();
}

/** Executes applyPendingLayout for WarPivotGrid. */
export function applyPendingLayout(host: PivotGridHost): WarPivotGridLayoutResult {
  return host.layoutController.model.applyPending();
}

/** Executes discardPendingLayout for WarPivotGrid. */
export function handleDiscardPendingLayout(host: PivotGridHost): void {
  host.layoutController.model.discardPending();
  host.requestUpdate();
}

/** Executes hasPendingLayout for WarPivotGrid. */
export function hasPendingLayout(host: PivotGridHost): boolean {
  return host.layoutController.model.hasPending();
}

/** Executes undoLayout for WarPivotGrid. */
export function handleUndoLayout(host: PivotGridHost): WarPivotGridLayoutResult {
  return host.layoutController.model.undo();
}

/** Executes redoLayout for WarPivotGrid. */
export function handleRedoLayout(host: PivotGridHost): WarPivotGridLayoutResult {
  return host.layoutController.model.redo();
}

/** Executes canUndoLayout for WarPivotGrid. */
export function canUndoLayout(host: PivotGridHost): boolean {
  return host.layoutController.model.canUndo();
}

/** Executes canRedoLayout for WarPivotGrid. */
export function canRedoLayout(host: PivotGridHost): boolean {
  return host.layoutController.model.canRedo();
}
