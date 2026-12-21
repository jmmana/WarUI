/** Scrollbar and range navigator of the `war-bar-chart` viewport. */
import { html, nothing } from 'lit';
import type { ZoomController } from './bar-chart-zoom.js';
import type { WarBarChartZoom } from './bar-chart-types.js';

/** Creates the pointer handler that moves the window to the pointer. */
function createSeekHandler(
  controller: ZoomController,
  total: number,
): (event: PointerEvent) => void {
  const { start, end } = controller.view;
  return (event) => {
    if (event.type === 'pointermove' && !event.buttons) return;
    const node = event.currentTarget as HTMLElement;
    node.setPointerCapture?.(event.pointerId);
    const box = node.getBoundingClientRect();
    let at = ((event.clientX - box.left) / (box.width || 1)) * total;
    if (controller.flipped) at = total - at;
    const half = (end - start) / 2;
    controller.set({ start: at - half, end: at + half }, false);
  };
}

/** Renders the miniature bars of the range navigator. */
function renderMiniBars(totals: number[]) {
  const max = Math.max(1, ...totals.map(Math.abs));
  return totals.map(
    (value) =>
      html`<i
        class="mini"
        style="block-size:${(Math.abs(value) / max) * 100}%"
      ></i>`,
  );
}

/** Renders the scrollbar and range navigator under the plot. */
export function renderZoomTrack(
  controller: ZoomController,
  zoom: WarBarChartZoom | undefined,
  hostTotal: number,
  totals: number[],
  label: (key: string) => string,
) {
  if (!controller.enabled || (!zoom?.scrollbar && !zoom?.navigator))
    return nothing;
  const { start, end } = controller.view;
  const total = Math.max(1, hostTotal);
  const seek = createSeekHandler(controller, total);
  return html`<div
    class="track ${zoom.navigator ? 'navigator' : ''}"
    role="scrollbar"
    tabindex="0"
    aria-label=${label('scrollbar')}
    aria-orientation="horizontal"
    aria-valuemin="0"
    aria-valuemax=${total - (end - start)}
    aria-valuenow=${start}
    @pointerdown=${seek}
    @pointermove=${seek}
    @keydown=${(event: KeyboardEvent) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!step) return;
      event.preventDefault();
      controller.pan(controller.flipped ? -step : step);
    }}
  >
    ${zoom.navigator ? renderMiniBars(totals) : nothing}
    <span
      class="thumb"
      style="inset-inline-start:${(start / total) * 100}%;inline-size:${
        ((end - start) / total) * 100
      }%"
    ></span>
  </div>`;
}
