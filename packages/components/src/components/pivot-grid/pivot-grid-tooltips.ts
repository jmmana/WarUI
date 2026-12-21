import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridCellTarget } from './pivot-interact.js';
import type { WarPivotGrid } from './war-pivot-grid.js';

/** Executes onFocusTip for WarPivotGrid. */
export function handleFocusTip(host: PivotGridHost, e: Event): void {
  const t = host.targetOf(e.target as Element);
  if (t) host.showTip(t, 0, 0);
}

/** Executes showTip for WarPivotGrid. */
export function handleShowTip(host: PivotGridHost, target: WarPivotGridCellTarget, x: number, y: number): void {
  host.feature<typeof import('./features/tooltip.js')>('tooltip')?.show(
    host as unknown as WarPivotGrid,
    target,
    x,
    y,
    (detail) => host.emit('tooltip-showing', detail, { cancelable: true }),
  );
}

/** Executes hideTip for WarPivotGrid. */
export function handleHideTip(host: PivotGridHost): void {
  host.feature<typeof import('./features/tooltip.js')>('tooltip')?.hide(host as unknown as WarPivotGrid);
}
