// Pointer, brush, touch and key events of the plot.
import { brushRect, brushed, dragLength } from './bar-chart-brush.js';
import { nearestBar, type TouchAction } from './bar-chart-touch.js';
import { type BarShape } from './bar-chart-layout.js';
import { handleBarPress } from './bar-chart-bar-events.js';
import { handlePaintedPick } from './bar-chart-render-labels.js';
import { applyTooltipPlacement } from './bar-chart-tooltip-place.js';
import { applyMode } from './bar-chart-config-checks.js';
import { setSelectedKeys, setHoveredBar, createBarEvent } from './bar-chart-selection.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Returns the brush point of the chart. */
export function getBrushPoint(chart: BarChartHost, event: PointerEvent): { x: number; y: number } {
  const box = (event.currentTarget as Element).getBoundingClientRect();
  return { x: event.clientX - box.left, y: event.clientY - box.top };
}

/** Handles the brush start of the chart. */
export function handleBrushStart(chart: BarChartHost, event: PointerEvent): boolean {
  if (!chart.brush?.enabled || event.button > 0) return false;
  const at = getBrushPoint(chart, event);
  const plot = chart.plotBox;
  if (
    at.x < plot.x ||
    at.x > plot.x + plot.width ||
    at.y < plot.y ||
    at.y > plot.y + plot.height
  )
    return false;
  chart.brushDrag = { from: at, active: false };
  return true;
}

/** Handles the brush move of the chart. */
export function handleBrushMove(chart: BarChartHost, event: PointerEvent): void {
  const drag = chart.brushDrag;
  const options = chart.brush;
  if (!drag || !options) return;
  const to = getBrushPoint(chart, event);
  if (
    !drag.active &&
    dragLength(drag.from, to, options.mode) < (options.minDragPx ?? 4)
  )
    return;
  drag.active = true;
  const rect = brushRect(drag.from, to, chart.plotBox, options.mode);
  drag.rect = rect;
  chart.brushing = rect;
  chart.hovered = undefined;
  if (options.live) {
    const { shapes, range } = brushed(chart.shapes, rect);
    const keys = shapes.map((s) => createBarEvent(chart, s).key);
    chart.emit('brush', { range, keys });
    if (chart.selectionMode !== 'none') setSelectedKeys(chart, keys);
  }
  chart.requestUpdate();
}

/** Handles the brush end of the chart. */
export function handleBrushEnd(chart: BarChartHost): void {
  const drag = chart.brushDrag;
  chart.brushDrag = undefined;
  chart.brushing = undefined;
  if (!drag?.active || !drag.rect) {
    chart.requestUpdate();
    return;
  }
  const { shapes, range } = brushed(chart.shapes, drag.rect);
  const keys = shapes.map((s) => createBarEvent(chart, s).key);
  if (chart.selectionMode !== 'none') setSelectedKeys(chart, keys);
  chart.emit('brush-end', { range, keys });
  // The click that ends a drag must not toggle a bar.
  chart.suppressClick = true;
  setTimeout(() => (chart.suppressClick = false), 0);
  chart.requestUpdate();
}

/** Whether the chart state is touch configured. */
export function isTouchConfigured(chart: BarChartHost): boolean {
  return Boolean(chart.touch || chart.tooltipOptions?.touch);
}

/** Handles the touch pick of the chart. */
export function handleTouchPick(chart: BarChartHost, x: number, y: number): BarShape | undefined {
  const reach =
    { ...chart.touch, ...chart.tooltipOptions?.touch }.minHitSize ?? 0;
  return nearestBar(chart.shapes, x, y, reach);
}

/** Handles the touch action of the chart. */
export function handleTouchAction(chart: BarChartHost, action: TouchAction): void {
  if (action.type === 'clear') {
    setHoveredBar(chart, undefined);
    chart.pinned = false;
    return;
  }
  const shape = handleTouchPick(chart, action.x, action.y);
  if (!shape) return;
  if (action.type === 'hover') {
    chart.hovered = shape.id;
    chart.emit('bar-hover-start', createBarEvent(chart, shape));
    return;
  }
  handleBarPress(chart, shape, new MouseEvent('click'));
  chart.hovered = shape.id;
}

/** Returns the touch point of the chart. */
export function getTouchPoint(chart: BarChartHost, event: PointerEvent): { x: number; y: number } {
  const box = (event.currentTarget as Element).getBoundingClientRect();
  return { x: event.clientX - box.left, y: event.clientY - box.top };
}

/** Handles the touch event of the chart. */
export function handleTouchEvent(chart: BarChartHost, event: PointerEvent, phase: 'down' | 'move' | 'up'): void {
  const type = event.pointerType;
  chart.lastPointer = type === 'touch' || type === 'pen' ? type : 'mouse';
  if (type !== 'touch' || !isTouchConfigured(chart)) return;
  const { x, y } = getTouchPoint(chart, event);
  if (phase === 'down') chart.gesture.down(x, y);
  else if (phase === 'move') chart.gesture.move(x, y);
  else chart.gesture.up(x, y);
}

/** Handles the plot wheel of the chart. */
export function handlePlotWheel(chart: BarChartHost, event: WheelEvent): void {
  if (!chart.perf.wheel(event)) chart.zoomer.wheel(event);
}

/** Handles the plot down of the chart. */
export function handlePlotDown(chart: BarChartHost, event: PointerEvent): void {
  handleTouchEvent(chart, event, 'down');
  if (handleBrushStart(chart, event)) return;
  chart.zoomer.down(event);
}

/** Handles the plot move of the chart. */
export function handlePlotMove(chart: BarChartHost, event: PointerEvent): void {
  handleTouchEvent(chart, event, 'move');
  if (chart.brushDrag) {
    handleBrushMove(chart, event);
    return;
  }
  if (event.pointerType === 'touch' && isTouchConfigured(chart)) return;
  chart.zoomer.move(event);
  if (chart.tooltipOptions?.position === 'pointer') {
    const box = (
      event.currentTarget as Element
    ).getBoundingClientRect();
    applyTooltipPlacement(chart, {
      x: event.clientX - box.left,
      y: event.clientY - box.top,
    });
  }
  handlePaintedPick(chart, event, 'hover');
  const box = (event.currentTarget as Element).getBoundingClientRect();
  applyMode(chart, { x: event.clientX - box.left, y: event.clientY - box.top },
    'pointer',
  );
}

/** Handles the plot up of the chart. */
export function handlePlotUp(chart: BarChartHost, event: PointerEvent): void {
  handleTouchEvent(chart, event, 'up');
  if (chart.brushDrag) {
    handleBrushEnd(chart);
    return;
  }
  chart.zoomer.up(event);
}

/** Handles the plot cancel of the chart. */
export function handlePlotCancel(chart: BarChartHost, event: PointerEvent): void {
  chart.gesture.cancel();
  chart.brushDrag = undefined;
  chart.brushing = undefined;
  chart.zoomer.up(event);
}

/** Handles the plot key of the chart. */
export function handlePlotKey(chart: BarChartHost, event: KeyboardEvent): void {
  if (chart.editor.shortcut(event)) return;
  chart.notes.key(event);
  if (!event.defaultPrevented) chart.zoomer.key(event);
}

/** Handles the plot double click of the chart. */
export function handlePlotDoubleClick(chart: BarChartHost, event: Event): void {
  if (!(event.target as Element).classList.contains('bar'))
    chart.zoomer.reset();
}

/** Handles the plot leave of the chart. */
export function handlePlotLeave(chart: BarChartHost): void {
  chart.live.hold('hover', false);
  if (!chart.pinned) setHoveredBar(chart, undefined);
}

/** Handles the plot click of the chart. */
export function handlePlotClick(chart: BarChartHost, event: MouseEvent): void {
  if ((event.target as Element).classList.contains('bar')) return;
  if (handlePaintedPick(chart, event, 'click')) return;
  chart.pinned = false;
  chart.hovered = undefined;
}
