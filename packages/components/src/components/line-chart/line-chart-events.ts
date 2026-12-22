import type { LineChartHost } from './line-chart-host.js';
import { applyLinePart, lineParts } from './line-chart-parts.js';

/** Downloads the pointer and keyboard code as soon as the chart is pointed at or focused. */
export function handleEnter(chart: LineChartHost): void {
  void applyLinePart(chart, 'interaction', () => {});
}

/** Keeps what the handlers read from an event, which is gone once it was dispatched. */
function createPointerCopy(event: MouseEvent): PointerEvent {
  const { clientX, clientY, currentTarget } = event;
  return { clientX, clientY, currentTarget } as PointerEvent;
}

/** A pointer move over the drawing. */
export function handleMove(chart: LineChartHost, event: PointerEvent): void {
  const copy = lineParts.interaction ? event : createPointerCopy(event);
  void applyLinePart(chart, 'interaction', (ui) => ui.handleMove(chart, copy));
}

/** A click on the drawing. */
export function handleClick(chart: LineChartHost, event: MouseEvent): void {
  const copy = lineParts.interaction ? event : createPointerCopy(event);
  void applyLinePart(chart, 'interaction', (ui) => ui.handleClick(chart, copy));
}

/** A key on the drawing; page scrolling is stopped before the code arrives. */
export function handleKey(chart: LineChartHost, event: KeyboardEvent): void {
  if (
    !lineParts.interaction &&
    chart.keyboard &&
    /^(Arrow|Home|End)/.test(event.key)
  )
    event.preventDefault();
  void applyLinePart(chart, 'interaction', (ui) => ui.handleKey(chart, event));
}

/** The pointer or the focus left: hides the tooltip, also after moves still waiting. */
export function handleLeave(chart: LineChartHost): void {
  const hide = () => {
    chart.keySeries = undefined;
    chart.active = undefined;
  };
  hide();
  if (!lineParts.interaction && chart.partLoads.size)
    void applyLinePart(chart, 'interaction', hide);
}
