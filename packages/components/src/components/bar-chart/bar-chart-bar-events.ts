// Events of one bar: press, keys, pointer and selection.
import { modeFor, modeNames, runMode } from './bar-chart-modes.js';
import { type BarShape } from './bar-chart-layout.js';
import { isTouchConfigured } from './bar-chart-plot-events.js';
import { getDirection, getSeriesList, getSeriesLabel } from './bar-chart-series-style.js';
import { getRawCategory, isMirrored } from './bar-chart-series-text.js';
import { emitModeWarning, applyMode } from './bar-chart-config-checks.js';
import { setSelectedKeys, getSelectionKey, setHoveredBar, createBarEvent, getSegmentOf } from './bar-chart-selection.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Handles the bar press of the chart. */
export function handleBarPress(chart: BarChartHost, shape: BarShape, event: Event): void {
  if (chart.zoomer.dragged) return;
  const detail = createBarEvent(chart, shape);
  if (!chart.emit('bar-click', detail, { cancelable: true })) return;
  chart.notes.clickBar(detail.category, detail.series, detail.value);
  if (chart.driller.enabled && chart.drilldown?.trigger !== 'dblclick')
    void chart.driller.down(shape.datum, getSegmentOf(chart, shape));
  if (chart.selectionMode === 'none') return;
  const { ctrlKey, metaKey, shiftKey } = event as MouseEvent;
  const isAdditive = ctrlKey || metaKey;
  if (shiftKey && applyRangeSelection(chart, shape, isAdditive)) return;
  if (applyModeSelection(chart, shape)) return;
  chart.anchor = detail.category;
  if (chart.selectedKeys.includes(detail.key)) chart.deselect(detail.key);
  else if (
    chart.selectionMode === 'multiple' &&
    !ctrlKey &&
    !metaKey &&
    !shiftKey
  )
    setSelectedKeys(chart, [detail.key]);
  else chart.select(detail.key);
}

/** Applies the range selection of the chart. */
export function applyRangeSelection(chart: BarChartHost, shape: BarShape, isAdditive: boolean): boolean {
  if (
    !chart.interaction?.rangeSelect ||
    chart.selectionMode !== 'multiple'
  )
    return false;
  const from = chart.rows.findIndex((r) => r.category === chart.anchor);
  if (from >= 0) {
    const [low, high] = [from, shape.category].sort((a, b) => a - b);
    const range = chart.shapes
      .filter((s) => s.category >= low! && s.category <= high!)
      .map((s) => getSelectionKey(chart, s));
    setSelectedKeys(chart, isAdditive
        ? [...new Set([...chart.selectedKeys, ...range])]
        : range,
    );
    return true;
  }
  return false;
}

/** Applies the mode selection of the chart. */
export function applyModeSelection(chart: BarChartHost, shape: BarShape): boolean {
  const picker = modeFor(modeNames(chart.interaction?.mode).selection);
  if (picker) {
    const keys = runMode(
      picker,
      {
        pointer: {
          x: shape.x + shape.width / 2,
          y: shape.y + shape.height / 2,
        },
        source: 'pointer',
        intersect: chart.interaction?.intersect === true,
        horizontal: getDirection(chart) === 'horizontal',
        plot: chart.plotBox,
        shapes: chart.shapes.map((s) => ({
          key: getSelectionKey(chart, s),
          category: s.category,
          series: s.series,
          value: s.value,
          x: s.x,
          y: s.y,
          width: s.width,
          height: s.height,
        })),
      },
      (value) =>
        emitModeWarning(chart, String(modeNames(chart.interaction?.mode).selection),
          `returned ${typeof value === 'string' || typeof value === 'number' ? String(value) : 'an invalid value'}`,
        ),
    );
    if (keys.length) {
      setSelectedKeys(chart, keys);
      return true;
    }
  }
  return false;
}

/** Handles the bar keydown of the chart. */
export function handleBarKeydown(chart: BarChartHost, event: KeyboardEvent, shape: BarShape): void {
  if (chart.access?.key(event, shape.id)) {
    event.preventDefault();
    return;
  }
  const category = getRawCategory(chart, shape.category);
  if (chart.editor.barKey(event, category, shape.series)) {
    event.preventDefault();
    return;
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    handleBarPress(chart, shape, event);
    return;
  }
  if (event.key === 'Escape') {
    if (chart.driller.depth) chart.driller.to(chart.driller.depth - 1);
    chart.hovered = undefined;
    return;
  }
  const next = getKeyTarget(chart, event.key, shape);
  if (next === null) return;
  event.preventDefault();
  if (next) focusBarTarget(chart, next, shape, event.key);
}

/** Returns the key target of the chart. */
export function getKeyTarget(chart: BarChartHost, pressed: string, shape: BarShape): BarShape | null | undefined {
  const horizontal = getDirection(chart) === 'horizontal';
  const keys = {
    [horizontal ? 'ArrowDown' : 'ArrowRight']: [1, 0],
    [horizontal ? 'ArrowUp' : 'ArrowLeft']: [-1, 0],
    [horizontal ? 'ArrowRight' : 'ArrowUp']: [0, 1],
    [horizontal ? 'ArrowLeft' : 'ArrowDown']: [0, -1],
  };
  const at = (category: number, series: number) =>
    chart.shapes.find((s) => s.category === category && s.series === series);
  let next: BarShape | undefined;
  if (pressed === 'Home') next = chart.shapes[0];
  else if (pressed === 'End') next = chart.shapes.at(-1);
  else {
    const move = keys[pressed];
    if (!move) return null;
    const [rawDc = 0, ds = 0] = move;
    // Visual mapping: when the category axis runs backwards on screen, the arrows flip.
    const backwards =
      (isMirrored(chart) && !horizontal) !== Boolean(chart.categoryAxis?.reverse);
    const dc =
      chart.keyboard?.arrowMapping === 'logical' || !backwards
        ? rawDc
        : -rawDc;
    let category = shape.category + dc;
    let series = shape.series + ds;
    // Skip over missing values.
    while (
      !next &&
      category >= 0 &&
      category < chart.rows.length &&
      series >= 0 &&
      series < getSeriesList(chart).length
    ) {
      next = at(category, series);
      category += dc;
      series += ds;
    }
  }
  return next;
}

/** Focuses the bar target of the chart. */
export function focusBarTarget(chart: BarChartHost, next: BarShape, shape: BarShape, pressed: string): void {
  const previous = chart.active;
  applyMode(chart, { x: next.x + next.width / 2, y: next.y + next.height / 2 },
    'keyboard',
  );
  chart.active = next.id;
  chart.hovered = next.id;
  chart.renderRoot
    .querySelector<SVGElement>(`[data-id="${next.id}"]`)
    ?.focus();
  if (previous !== next.id)
    chart.emit('focused-index-change', {
      index: next.category,
      series: getSeriesLabel(chart, next.series),
      category: getRawCategory(chart, next.category),
      key: pressed,
      previous: shape.category,
    });
}

/** Handles the bar double click of the chart. */
export function handleBarDoubleClick(chart: BarChartHost, shape: BarShape): void {
    chart.emit('bar-dblclick', createBarEvent(chart, shape));
    chart.editor.openEditor(
      getRawCategory(chart, shape.category),
      shape.series,
      'dblclick',
    );
    if (chart.drilldown?.trigger === 'dblclick')
      void chart.driller.down(shape.datum, getSegmentOf(chart, shape));
}

/** Handles the bar menu of the chart. */
export function handleBarMenu(chart: BarChartHost, shape: BarShape, event: Event): void {
    if (
      !chart.emit('bar-contextmenu', createBarEvent(chart, shape), {
        cancelable: true,
      })
    )
      event.preventDefault();
}

/** Handles the bar enter of the chart. */
export function handleBarEnter(chart: BarChartHost, shape: BarShape, event: PointerEvent): void {
    if (isTouchConfigured(chart) && event.pointerType === 'touch')
      return;
    chart.emit('bar-hover-start', createBarEvent(chart, shape));
    if (chart.tooltipOptions?.trigger !== 'click' && !chart.pinned)
      setHoveredBar(chart, shape.id);
}

/** Handles the bar click of the chart. */
export function handleBarClick(chart: BarChartHost, shape: BarShape, event: Event): void {
    if (isTouchConfigured(chart) && chart.lastPointer === 'touch')
      return;
    handleBarPress(chart, shape, event);
    chart.pinned = Boolean(
      chart.tooltipOptions?.trigger === 'click' ||
      chart.tooltipOptions?.pinnable,
    );
    chart.hovered = shape.id;
}

/** Handles the bar focus of the chart. */
export function handleBarFocus(chart: BarChartHost, shape: BarShape): void {
    chart.active = shape.id;
    chart.hovered = shape.id;
}
