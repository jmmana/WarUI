import type { LineChartHost } from './line-chart-host.js';
import type { WarLineChartSeriesState } from './line-chart-types.js';
import {
  setActive,
  getSelectedPoints,
  applyPointSelect,
  applyPointDeselect,
  applySelectionClear,
  togglePoint,
} from './line-chart-point-selection.js';
import {
  handleClick,
  handleEnter,
  handleKey,
  handleLeave,
  handleMove,
} from './line-chart-events.js';
import { LineChartSeriesApiBase } from './line-chart-base-series-api.js';

/** Exposes the point selection and pointer handlers of the line chart. */
export class LineChartSelectionBase extends LineChartSeriesApiBase {
  /** Puts a series on top, dims it or restores it, without a pointer. */
  setSeriesState(seriesId: string, state: WarLineChartSeriesState): void {
    const host = this as unknown as LineChartHost;
    const dimmed = new Set(host.dimmedIds);
    if (state === 'dimmed') dimmed.add(seriesId);
    else dimmed.delete(seriesId);
    host.dimmedIds = dimmed;
    if (state === 'emphasis') host.emphasized = seriesId;
    else if (host.emphasized === seriesId) host.emphasized = undefined;
    host.emit('series-state-change', { seriesId, state });
  }

  /** Shows the shared tooltip at a category index, or hides it. */
  setActive(index: number | undefined): void {
    return setActive(this as unknown as LineChartHost, index);
  }

  /** Selected points as `{ seriesId, index }`. */
  getSelectedPoints(): { seriesId: string; index: number }[] {
    return getSelectedPoints(this as unknown as LineChartHost);
  }

  /** Selects a point; `single` mode replaces the selection, `multiple` adds to it. */
  selectPoint(seriesId: string, index: number): void {
    return applyPointSelect(this as unknown as LineChartHost, seriesId, index);
  }

  deselectPoint(seriesId: string, index: number): void {
    return applyPointDeselect(
      this as unknown as LineChartHost,
      seriesId,
      index,
    );
  }

  clearSelection(): void {
    return applySelectionClear(this as unknown as LineChartHost);
  }

  togglePoint(seriesId: string, index: number): void {
    return togglePoint(this as unknown as LineChartHost, seriesId, index);
  }

  private handleClick = (event: MouseEvent): void =>
    handleClick(this as unknown as LineChartHost, event);

  // ---- interaction ---------------------------------------------------------

  private plotBox = { left: 0, top: 0, width: 0, height: 0 };

  private handleMove = (event: PointerEvent): void =>
    handleMove(this as unknown as LineChartHost, event);

  private handleEnter = (): void =>
    handleEnter(this as unknown as LineChartHost);

  private handleLeave = (): void =>
    handleLeave(this as unknown as LineChartHost);

  private handleKey = (event: KeyboardEvent): void =>
    handleKey(this as unknown as LineChartHost, event);
}
