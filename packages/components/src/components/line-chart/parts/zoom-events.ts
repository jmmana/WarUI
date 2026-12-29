/** The life of one gesture: its start, its changes, one a frame, and its end. */
import type { LineChartHost } from '../line-chart-host.js';
import type {
  WarLineChartViewport,
  WarLineChartViewportChange,
} from '../line-chart-zoom-types.js';

type Source = WarLineChartViewportChange['source'];
type Shown = Omit<WarLineChartViewportChange, 'source' | 'previous'>;

interface Gesture {
  source: Source;
  from: WarLineChartViewport | undefined;
  timer?: ReturnType<typeof setTimeout>;
}

interface Events {
  gesture?: Gesture | undefined;
  frame?: number | undefined;
  /** The change that waits for the next frame. */
  held?: WarLineChartViewportChange | undefined;
  show?: () => Shown;
}

/** How long a gesture without a release may pause, in milliseconds. */
const idle: Partial<Record<Source, number>> = { wheel: 150, keyboard: 600 };

const charts = new WeakMap<LineChartHost, Events>();

function getEvents(chart: LineChartHost): Events {
  let events = charts.get(chart);
  if (!events) charts.set(chart, (events = {}));
  return events;
}

/** Opens a gesture, unless one of this source is open; another one ends. */
export function handleGestureStart(
  chart: LineChartHost,
  source: Source,
  show: () => Shown,
): void {
  const events = getEvents(chart);
  if (events.gesture?.source !== source) applyGestureEnd(chart);
  events.show = show;
  if (events.gesture) return void clearTimeout(events.gesture.timer);
  const from = chart.viewport;
  events.gesture = { source, from };
  chart.emit<WarLineChartViewportChange>('viewport-change-start', {
    source,
    ...show(),
    previous: from,
  });
}

/** Sends a change now, or the newest one of a frame at the next frame. */
function handleFrame(chart: LineChartHost): void {
  const events = getEvents(chart);
  const { held } = events;
  events.held = undefined;
  events.frame = undefined;
  if (!held) return;
  chart.emit<WarLineChartViewportChange>('viewport-change', held);
  events.frame = requestAnimationFrame(() => handleFrame(chart));
}

/**
 * Reports a change and sets when its gesture ends: with the release while a
 * pointer is down, else once it has been idle.
 */
export function handleGestureChange(
  chart: LineChartHost,
  change: WarLineChartViewportChange,
  isPressed: boolean,
  show: () => Shown,
): void {
  const events = getEvents(chart);
  events.show = show;
  const { held } = events;
  events.held = held ? { ...change, previous: held.previous } : change;
  if (events.frame === undefined) handleFrame(chart);
  if (!isPressed) applyGestureRelease(chart, idle[change.source] ?? 0);
}

/** Ends the gesture after `wait` or the `debounceMs` of the app. */
export function applyGestureRelease(chart: LineChartHost, wait = 0): void {
  const { gesture } = getEvents(chart);
  if (!gesture) return;
  clearTimeout(gesture.timer);
  const after = chart.zoom?.events?.debounceMs ?? wait;
  if (after > 0)
    gesture.timer = setTimeout(() => applyGestureEnd(chart), after);
  else applyGestureEnd(chart);
}

/** Sends what still waits, then the end of the open gesture. */
export function applyGestureEnd(chart: LineChartHost): void {
  const events = getEvents(chart);
  const { gesture, held, show } = events;
  if (!gesture) return;
  clearTimeout(gesture.timer);
  events.gesture = undefined;
  events.held = undefined;
  if (held) chart.emit<WarLineChartViewportChange>('viewport-change', held);
  chart.emit<WarLineChartViewportChange>('viewport-change-end', {
    source: gesture.source,
    ...show!(),
    previous: gesture.from,
  });
}

/** Drops the open gesture and its timers without a word. */
export function applyGestureRemoval(chart: LineChartHost): void {
  const events = getEvents(chart);
  clearTimeout(events.gesture?.timer);
  cancelAnimationFrame(events.frame ?? 0);
  charts.delete(chart);
}
