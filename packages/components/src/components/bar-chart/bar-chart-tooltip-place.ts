// Position, portal and events of the tooltip.
import { adoptStyles, render as litRender } from 'lit';
import { tooltipPosition } from './bar-chart-interaction.js';
import { physicalSide } from './bar-chart-i18n.js';
import { type BarShape } from './bar-chart-layout.js';
import { getDirection } from './bar-chart-series-style.js';
import { isMirrored } from './bar-chart-series-text.js';
import { getBoxHeight } from './bar-chart-data-window.js';
import type { BarChartHost } from './bar-chart-host.js';
import { getFlatStyles } from './bar-chart-element-data.js';
import { WarBarChart } from './war-bar-chart.js';

/** Reports the tooltip state of the chart. */
export function emitTooltipState(chart: BarChartHost): void {
  const { visible, key } = chart.getTooltipState();
  const shown = visible ? key! : '';
  if (shown === chart.tooltipShown) return;
  chart.tooltipShown = shown;
  chart.emit(shown ? 'tooltip-show' : 'tooltip-hide', { key });
  if (shown && chart.tooltipOptions?.announce)
    queueMicrotask(() => {
      chart.notice =
        chart.renderRoot
          .querySelector('.tooltip')
          ?.textContent?.replace(/\s+/g, ' ')
          .trim() ?? '';
    });
}

/** Places the tooltip when a side or anchor is asked for. */
export function applyTooltipPlacement(chart: BarChartHost, pointer?: { x: number; y: number }): void {
  const tip = chart.renderRoot.querySelector<HTMLElement>('.tooltip');
  if (!tip) return;
  const options = chart.tooltipOptions;
  const shape = chart.shapes.find((s) => s.id === chart.hovered);
  const custom =
    options?.placement || options?.position || options?.anchorTo || pointer;
  if (!shape || !custom) {
    tip.classList.toggle(
      'below',
      parseFloat(tip.style.top) < tip.offsetHeight + 8,
    );
    return;
  }
  const anchor = getTooltipAnchor(chart, shape, pointer);
  const spot = tooltipPosition(
    anchor,
    { width: tip.offsetWidth, height: tip.offsetHeight },
    {
      x: 0,
      y: 0,
      width: chart.width || chart.measured || 600,
      height: getBoxHeight(chart),
    },
    {
      placement: pointer
        ? 'right'
        : physicalSide<'auto' | 'top' | 'bottom' | 'left' | 'right'>(
            options?.placement,
            isMirrored(chart),
          ),
      offset: options?.offset,
      negative: shape.value < 0,
    },
  );
  tip.dataset.placement = spot.placement;
  tip.classList.add('placed');
  tip.style.left = `${spot.x}px`;
  tip.style.top = `${spot.y}px`;
}

/** Returns the tooltip anchor of the chart. */
export function getTooltipAnchor(chart: BarChartHost, shape: BarShape, pointer: { x: number; y: number } | undefined) {
  const options = chart.tooltipOptions;
  const horizontal = getDirection(chart) === 'horizontal';
  const geometry = chart.notes.geometry;
  let anchor = { x: shape.x, y: shape.y, width: shape.width, height: 0 };
  if (options?.anchorTo === 'bar-center')
    anchor.y = shape.y + shape.height / 2;
  else if (options?.anchorTo === 'category') {
    const middle = geometry.bandStart(shape.category) + geometry.band / 2;
    anchor = horizontal
      ? {
          x: geometry.plot.x,
          y: middle,
          width: geometry.plot.width,
          height: 0,
        }
      : { x: middle, y: geometry.plot.y, width: 0, height: 0 };
  } else if (horizontal)
    anchor = {
      x: shape.x,
      y: shape.y,
      width: shape.width,
      height: shape.height,
    };
  if (pointer) anchor = { ...pointer, width: 0, height: 0 };
  return anchor;
}

/** Renders the tooltip outside the chart when `tooltip.appendTo` asks for it. */
export function syncPortal(chart: BarChartHost): void {
  const options = chart.tooltipOptions;
  const target = options?.appendTo;
  const content = chart.portalContent;
  chart.portalContent = undefined;
  if (!target || target === 'chart' || !content) {
    chart.portalHost?.remove();
    chart.portalHost = undefined;
    return;
  }
  const parent = target === 'body' ? chart.ownerDocument.body : target;
  if (!chart.portalHost || chart.portalHost.parentNode !== parent) {
    chart.portalHost?.remove();
    const host = chart.ownerDocument.createElement('div');
    host.setAttribute('data-war-bar-chart-tooltip', '');
    host.style.setProperty('position', 'fixed');
    host.style.setProperty('pointer-events', 'none');
    host.style.setProperty('width', '0');
    host.style.setProperty('height', '0');
    adoptStyles(
      host.attachShadow({ mode: 'open' }),
      getFlatStyles(WarBarChart.styles),
    );
    parent.append(host);
    chart.portalHost = host;
  }
  const box = chart.getBoundingClientRect();
  const svgBox = chart.renderRoot
    .querySelector('svg[part=svg]')
    ?.getBoundingClientRect();
  const host = chart.portalHost;
  host.style.setProperty('left', `${svgBox?.left ?? box.left}px`);
  host.style.setProperty('top', `${svgBox?.top ?? box.top}px`);
  host.style.setProperty('z-index', String(options?.zIndex ?? 1000));
  litRender(content, host.shadowRoot as unknown as HTMLElement);
}
