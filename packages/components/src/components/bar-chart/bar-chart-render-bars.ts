// The bar paths, their labels and styles.
import { nothing, svg } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { barMotion, staggerRank } from './bar-chart-animation.js';
import { shapePath } from './bar-chart-registry.js';
import { type BarShape } from './bar-chart-layout.js';
import type { WarBarChartAnimation } from './bar-chart-types.js';
import { handleBarDoubleClick, handleBarMenu, handleBarEnter, handleBarClick, handleBarFocus, handleBarKeydown } from './bar-chart-bar-events.js';
import { getPatternKeys } from './bar-chart-render-marks.js';
import { getLabelText } from './bar-chart-render-labels.js';
import { isStacked, getDirection, getSeriesList, getSeriesLabel, getShapeColor } from './bar-chart-series-style.js';
import { getRawCategory, formatCategory, formatTooltipValue, formatText } from './bar-chart-series-text.js';
import { getDrillMotion, getZoomMotion } from './bar-chart-motion-morph.js';
import { getUid } from './bar-chart-feature-load.js';
import { getLegendOptions, getSelectionKey, createBarEvent } from './bar-chart-selection.js';
import type { BarChartView } from './bar-chart-view-types.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Whether the chart state is bar dimmed. */
export function isBarDimmed(chart: BarChartHost, shape: BarShape, hovered: BarShape | undefined): boolean {
  const matched = chart.interaction?.externalFilter;
  if (
    matched &&
    !matched.categories.includes(getRawCategory(chart, shape.category))
  )
    return true;
  const lit = chart.highlightedKeys;
  if (lit?.length)
    return !(
      lit.includes(getSelectionKey(chart, shape)) ||
      lit.includes(getRawCategory(chart, shape.category))
    );
  if (chart.hover?.enabled === false) hovered = undefined;
  if (
    chart.highlighted !== undefined &&
    getLegendOptions(chart).highlightOnHover !== false
  )
    return chart.highlighted !== shape.series;
  if (hovered && chart.hover?.dimOthers !== false) {
    const scope =
      chart.hover?.scope ??
      (chart.tooltipMode === 'shared' ? 'category' : 'bar');
    if (scope === 'category') return hovered.category !== shape.category;
    if (scope === 'series') return hovered.series !== shape.series;
    return hovered.id !== shape.id;
  }
  return (
    chart.selectedKeys.length > 0 &&
    !chart.selectedKeys.includes(createBarEvent(chart, shape).key)
  );
}

/** Returns the bar fill of the chart. */
export function getBarFill(chart: BarChartHost, shape: BarShape): string {
  const zone = chart.notes.colorFor(shape.value);
  if (zone) return zone;
  const pattern = chart.styles_.get(shape.id)?.pattern;
  if (pattern) {
    const at = getPatternKeys(chart).indexOf(
      `${pattern} ${getShapeColor(chart, shape)}`,
    );
    return `url(#${getUid(chart)}-e${at})`;
  }
  return getSeriesList(chart)[shape.series]?.pattern
    ? `url(#${getUid(chart)}-p${shape.series})`
    : (chart.look?.fill(shape, getUid(chart)) ?? getShapeColor(chart, shape));
}

/** Rectangle of one bar, rounded on every corner or on its value end. */
export function getBarPath(chart: BarChartHost, shape: BarShape): string {
  const { x, y, width: w, height: h } = shape;
  if (chart.barShape)
    return shapePath(chart.barShape, {
      x,
      y,
      width: w,
      height: h,
      value: shape.value,
      horizontal: getDirection(chart) === 'horizontal',
      category: getRawCategory(chart, shape.category),
      series: shape.series,
    });
  const r = Math.max(0, Math.min(chart.cornerRadius, w / 2, h / 2));
  let [tl, tr, br, bl] = [r, r, r, r];
  if (chart.cornerRadiusMode === 'end') {
    const negative =
      shape.value < chart.baseline !== Boolean(chart.valueAxis?.reverse);
    if (getDirection(chart) === 'horizontal') {
      if (negative) tr = br = 0;
      else tl = bl = 0;
    } else if (negative) tl = tr = 0;
    else bl = br = 0;
  }
  return `M${x + tl},${y}H${x + w - tr}Q${x + w},${y} ${x + w},${y + tr}V${y + h - br}Q${x + w},${y + h} ${x + w - br},${y + h}H${x + bl}Q${x},${y + h} ${x},${y + h - bl}V${y + tl}Q${x},${y} ${x + tl},${y}Z`;
}

/** Returns the bar look of the chart. */
export function getBarLook(chart: BarChartHost, shape: BarShape): string {
  const type = chart.series?.[shape.series]?.type;
  const hidden =
    type && type !== 'bar' ? 'opacity:0;pointer-events:none;' : '';
  const style = chart.styles_.get(shape.id);
  if (!style) return hidden;
  return (
    hidden +
    [
      style.opacity === undefined ? '' : `opacity:${style.opacity};`,
      style.filter ? `filter:${style.filter};` : '',
      style.outline
        ? 'stroke:var(--war-color-on-surface);stroke-width:2;'
        : '',
    ].join('')
  );
}

/** Draws the bars of the chart. */
export function renderBars(chart: BarChartHost, view: BarChartView) {
  const { drawn } = view;
  return repeat(
    drawn,
    (shape) => `${getRawCategory(chart, shape.category)}|${shape.series}`,
    (shape, index) => renderBar(chart, view, shape, index),
  );
}

/** Draws the bar of the chart. */
export function renderBar(chart: BarChartHost, view: BarChartView, shape: BarShape, index: number) {
  const { current, hoveredShape } = view;
  return svg`<path class="${getBarClass(chart, shape, hoveredShape)}" part="bar ${
            chart.selectedKeys.includes(createBarEvent(chart, shape).key)
              ? 'bar-selected'
              : ''
          } ${hoveredShape?.id === shape.id ? 'bar-hovered' : ''}"
            role=${
              chart.accessibility?.roleStructure === 'graphics'
                ? 'graphics-symbol'
                : 'img'
            } data-id=${shape.id}
            aria-label=${getBarLabel(chart, shape)}
            data-hit=${chart.modeKeys.has(getSelectionKey(chart, shape)) ? '' : nothing}
            aria-pressed=${
              chart.selectionMode === 'none'
                ? nothing
                : String(chart.selectedKeys.includes(createBarEvent(chart, shape).key))
            }
            tabindex=${shape.id === current ? 0 : -1}
            aria-describedby=${
              hoveredShape?.id === shape.id && chart.tooltipMode !== 'none'
                ? `${getUid(chart)}-tip`
                : nothing
            }
            aria-disabled=${
              chart.interaction?.isSelectable?.(
                shape.datum,
                getSelectionKey(chart, shape),
              ) === false
                ? 'true'
                : nothing
            }
            d=${getBarPath(chart, shape)}
            x=${shape.x} y=${shape.y} width=${shape.width} height=${shape.height}
            style="${getBarStyle(chart, view, shape, index)}"
            @dblclick=${() => handleBarDoubleClick(chart, shape)}
            @contextmenu=${(event: Event) => handleBarMenu(chart, shape, event)}
            @pointerleave=${() =>
              chart.emit('bar-hover-end', createBarEvent(chart, shape))}
            @pointerenter=${(event: PointerEvent) =>
              handleBarEnter(chart, shape, event)}
            @click=${(event: Event) => handleBarClick(chart, shape, event)}
            @focus=${() => handleBarFocus(chart, shape)}
            @blur=${() => {
              if (!chart.pinned) chart.hovered = undefined;
            }}
            @keydown=${(event: KeyboardEvent) => handleBarKeydown(chart, event, shape)}></path>`;
}

/** Returns the bar class of the chart. */
export function getBarClass(chart: BarChartHost, shape: BarShape, hoveredShape: BarShape | undefined): string {
  return `bar ${
            chart.driller.canDrill(shape.datum) ? 'drillable' : ''
          } ${isBarDimmed(chart, shape, hoveredShape) ? 'dim' : ''} ${
            hoveredShape?.id === shape.id &&
            (chart.hover?.fill || chart.hover?.stroke)
              ? 'hovering'
              : ''
          } ${
            chart.editor.pending.has(createBarEvent(chart, shape).key) ? 'pending' : ''
          } ${chart.notes.isOutlier(shape.value) ? 'outlier' : ''} ${
            chart.selectedKeys.includes(createBarEvent(chart, shape).key)
              ? 'selected'
              : ''
          } ${
            chart.look?.barClass(
              shape,
              chart.selectedKeys.includes(createBarEvent(chart, shape).key),
              hoveredShape?.id === shape.id,
            ) ?? ''
          }`;
}

/** Returns the bar label of the chart. */
export function getBarLabel(chart: BarChartHost, shape: BarShape): string {
  return (

              chart.ariaLabelFormatter?.(createBarEvent(chart, shape)) ??
              chart.barLabelFormatter?.(createBarEvent(chart, shape)) ??
              `${chart.dataLabels?.template ? `${[getLabelText(chart, shape, chart.dataLabels, NaN)].flat().join(' ')}. ` : ''}${formatText(chart, 'barDescription',
                {
                  category: formatCategory(chart, shape.category),
                  series: getSeriesLabel(chart, shape.series),
                  value: formatTooltipValue(chart, shape),
                },
              )}${
                chart.styles_.get(shape.id)?.label
                  ? `, ${chart.styles_.get(shape.id)!.label}`
                  : ''
              }`
  );
}

/** Returns the bar style of the chart. */
export function getBarStyle(chart: BarChartHost, view: BarChartView, shape: BarShape, index: number): string {
  const { still, horizontal, tier, values, base } = view;
  return `cursor:${
              chart.interaction?.cursor?.resolver?.(shape.datum) ??
              chart.interaction?.cursor?.bar ??
              ''
            };fill:${getBarFill(chart, shape)};${getBarLook(chart, shape)}${barMotion({
              options: still
                ? false
                : (getDrillMotion(chart) ?? getZoomMotion(chart)),
              series: (
                getSeriesList(chart)[shape.series] as {
                  animation?: WarBarChartAnimation;
                }
              ).animation,
              horizontal,
              tier,
              stacked: isStacked(chart),
              segment: shape.series,
              rank: staggerRank(
                index,
                chart.shapes.length,
                shape.value,
                values,
                (chart.animation || undefined)?.order,
              ),
            })}transform-origin:${horizontal ? base : 0}px ${horizontal ? 0 : base}px`;
}
