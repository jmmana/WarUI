import { getLineChartHost } from './line-chart-host.js';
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
    const host = getLineChartHost(this);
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
    return setActive(getLineChartHost(this), index);
  }

  /** Selected points as `{ seriesId, index }`. */
  getSelectedPoints(): { seriesId: string; index: number }[] {
    return getSelectedPoints(getLineChartHost(this));
  }

  /** Selects a point; `single` mode replaces the selection, `multiple` adds to it. */
  selectPoint(seriesId: string, index: number): void {
    return applyPointSelect(getLineChartHost(this), seriesId, index);
  }

  deselectPoint(seriesId: string, index: number): void {
    return applyPointDeselect(getLineChartHost(this), seriesId, index);
  }

  clearSelection(): void {
    return applySelectionClear(getLineChartHost(this));
  }

  togglePoint(seriesId: string, index: number): void {
    return togglePoint(getLineChartHost(this), seriesId, index);
  }

  private handleClick = (event: MouseEvent): void =>
    handleClick(getLineChartHost(this), event);

  // ---- interaction ---------------------------------------------------------

  private plotBox = { left: 0, top: 0, width: 0, height: 0 };

  private handleMove = (event: PointerEvent): void =>
    handleMove(getLineChartHost(this), event);

  private handleEnter = (): void => handleEnter(getLineChartHost(this));

  private handleLeave = (): void => handleLeave(getLineChartHost(this));

  private handleKey = (event: KeyboardEvent): void =>
    handleKey(getLineChartHost(this), event);
}
