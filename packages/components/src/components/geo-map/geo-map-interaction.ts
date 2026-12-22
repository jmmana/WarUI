/* Pointer, wheel and keyboard input of the map, and its tooltip. */
import { findNeighbour } from '@warlockcode/warui-core/geo/view';
import { formatGeoValue, getRegionDetail } from './geo-map-data.js';
import {
  handleRegion,
  applyDrill,
  syncViewToPoint,
  setMapView,
  setSelected,
  getScreenPoint,
  applyZoom,
} from './geo-map-actions.js';
import type { GeoMapHost, GeoTip } from './geo-map-host.js';

type Arrow = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight';
type Layers = typeof import('./features/layers.js');

const pointers = new WeakMap<object, Map<number, [number, number]>>();

/** The fingers and buttons held on one map. */
function getPointers(host: GeoMapHost): Map<number, [number, number]> {
  let held = pointers.get(host);
  if (!held) pointers.set(host, (held = new Map<number, [number, number]>()));
  return held;
}

/** A pointer position in drawing pixels. */
function getDrawingPoint(
  host: GeoMapHost,
  svg: Element,
  event: MouseEvent,
): [number, number] {
  const box = svg.getBoundingClientRect();
  const ratio = box.width ? host.getSize().width / box.width : 1;
  return [
    (event.clientX - box.left) * ratio,
    (event.clientY - box.top) * ratio,
  ];
}

/** The region or marker under an event. */
function getTarget(event: Event): {
  node: SVGElement | null;
  key: string | undefined;
  marker: number | undefined;
} {
  const node = (event.target as Element).closest<SVGElement>(
    '[data-key], [data-marker], [data-flow]',
  );
  const marker = node?.dataset['marker'];
  return {
    node,
    key: node?.dataset['key'],
    marker: marker === undefined ? undefined : Number(marker),
  };
}

/** What the tooltip says about a region. */
function getRegionTip(
  host: GeoMapHost,
  key: string,
): Pick<GeoTip, 'title' | 'lines'> | undefined {
  const region = host.model.regions.find((r) => r.id === key);
  if (!region) return undefined;
  const detail = getRegionDetail(host, region);
  return {
    title: detail.name,
    lines: host.tooltipFormat
      ? [host.tooltipFormat(detail)]
      : [formatGeoValue(host, detail.value)],
  };
}

/** Shows the tooltip of what an event is on, at a drawing position. */
function openTip(host: GeoMapHost, event: Event, at?: [number, number]): void {
  const { node, key, marker } = getTarget(event);
  if (!node || host.noTooltip) return;
  const layers = host.feature<Layers>('layers');
  let content: Pick<GeoTip, 'title' | 'lines'> | undefined;
  let center: [number, number] | undefined;
  if (key !== undefined) {
    content = getRegionTip(host, key);
    center = host.model.regions.find((r) => r.id === key)?.center;
  } else if (marker !== undefined && layers) {
    content = layers.formatMarker(host, marker);
    center = layers.getMarkerCenter(host, marker);
  } else if (node.dataset['flow']) {
    content = { title: node.dataset['flow'], lines: [] };
  }
  const point = at ?? (center && getScreenPoint(host, center));
  if (content && point) host.tip = { ...content, x: point[0], y: point[1] };
}

/** Starts a drag or a pinch. */
export function handlePointerDown(host: GeoMapHost, event: PointerEvent): void {
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  const held = getPointers(host);
  if (!held.size) host.isDragged = false;
  held.set(
    event.pointerId,
    getDrawingPoint(host, event.currentTarget as Element, event),
  );
}

/** Zooms by the change of distance between two fingers, and follows them. */
function applyPinch(
  host: GeoMapHost,
  before: [number, number][],
  after: [number, number][],
): void {
  const [a, b] = before as [[number, number], [number, number]];
  const [c, d] = after as [[number, number], [number, number]];
  const from = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const to = Math.hypot(c[0] - d[0], c[1] - d[1]);
  applyZoom(host, from ? to / from : 1, (c[0] + d[0]) / 2, (c[1] + d[1]) / 2);
  const { view } = host;
  setMapView(host, {
    k: view.k,
    x: view.x + (c[0] + d[0] - a[0] - b[0]) / 2,
    y: view.y + (c[1] + d[1] - a[1] - b[1]) / 2,
  });
}

/** Pans, pinches or, with nothing held, hovers. */
export function handlePointerMove(host: GeoMapHost, event: PointerEvent): void {
  const svg = event.currentTarget as Element;
  const held = getPointers(host);
  const last = held.get(event.pointerId);
  if (event.pointerType === 'mouse' && !event.buttons) held.clear();
  if (!last || !held.size) return;
  const next = getDrawingPoint(host, svg, event);
  const dx = next[0] - last[0];
  const dy = next[1] - last[1];
  // A few pixels of tremor still count as a click.
  if (!host.isDragged && Math.hypot(dx, dy) < 4 && held.size < 2) return;
  if (!host.isDragged) svg.setPointerCapture?.(event.pointerId);
  host.isDragged = true;
  const before = [...held.values()].slice(0, 2);
  held.set(event.pointerId, next);
  if (held.size > 1) return applyPinch(host, before, [...held.values()]);
  const { view } = host;
  if (view.k > 1)
    setMapView(host, { k: view.k, x: view.x + dx, y: view.y + dy });
}

/** Releases a finger or button. */
export function handlePointerUp(host: GeoMapHost, event: PointerEvent): void {
  getPointers(host).delete(event.pointerId);
}

/** Zooms with the wheel; at the limit the page scrolls as usual. */
export function handleWheel(host: GeoMapHost, event: WheelEvent): void {
  if (host.noWheelZoom) return;
  const [x, y] = getDrawingPoint(host, event.currentTarget as Element, event);
  const step = event.deltaMode ? event.deltaY * 20 : event.deltaY;
  if (applyZoom(host, Math.exp(-step * 0.002), x, y)) event.preventDefault();
}

/** Tooltip on hover. */
export function handleHover(host: GeoMapHost, event: PointerEvent): void {
  if (getPointers(host).size) return;
  const svg = event.currentTarget as Element;
  openTip(host, event, getDrawingPoint(host, svg, event));
}

/** Tooltip on focus, and remembers which item has it. */
export function handleFocusIn(host: GeoMapHost, event: FocusEvent): void {
  const { key, marker } = getTarget(event);
  if (key !== undefined) host.focusKey = key;
  if (marker !== undefined) host.markerFocus = marker;
  // Pointer focus keeps the tooltip where the pointer is.
  if (!getPointers(host).size) openTip(host, event);
}

/** Chooses a region or a marker. */
export function handleClick(host: GeoMapHost, event: MouseEvent): void {
  if (host.isDragged) return;
  const { key, marker } = getTarget(event);
  if (key !== undefined) {
    host.focusKey = key;
    handleRegion(host, key);
  } else if (marker !== undefined) {
    host.markerFocus = marker;
    host.feature<Layers>('layers')?.handleMarker(host, marker);
  }
}

/** Zooms in on a double click, unless a click already does something. */
export function handleDoubleClick(host: GeoMapHost, event: MouseEvent): void {
  if (host.drill || host.selectionMode !== 'none') return;
  const [x, y] = getDrawingPoint(host, event.currentTarget as Element, event);
  applyZoom(host, 2, x, y);
}

/** Focuses the item an arrow key leads to and brings it into view. */
async function focusNeighbour(
  host: GeoMapHost,
  key: Arrow,
  from: { key: string | undefined; marker: number | undefined },
): Promise<void> {
  const layers = host.feature<Layers>('layers');
  let selector: string;
  let center: [number, number];
  if (from.key !== undefined) {
    const { regions } = host.model;
    const at = regions.findIndex((r) => r.id === from.key);
    const next =
      regions[
        findNeighbour(
          regions.map((r) => r.center),
          at,
          key,
        )
      ];
    if (!next) return;
    host.focusKey = next.id;
    center = next.center;
    selector = `[data-key="${CSS.escape(next.id)}"]`;
  } else {
    const next = layers?.getNeighbourMarker(host, from.marker!, key) ?? -1;
    if (next < 0) return;
    host.markerFocus = next;
    center = layers!.getMarkerCenter(host, next);
    selector = `[data-marker="${next}"]`;
  }
  syncViewToPoint(host, center);
  await host.updateComplete;
  host.renderRoot.querySelector<SVGElement>(selector)?.focus();
}

/** Escape closes the tooltip, then the selection, then goes up a level. */
function handleEscape(host: GeoMapHost): boolean {
  if (host.tip) host.tip = null;
  else if (host.selected.length) setSelected(host, []);
  else if (host.path.length) applyDrill(host, host.path.slice(0, -1));
  else return false;
  return true;
}

/** Zoom, reset and back keys, valid anywhere on the map. */
function handleCommandKey(host: GeoMapHost, key: string): boolean {
  if (key === '+' || key === '=') applyZoom(host, 1.5);
  else if (key === '-') applyZoom(host, 1 / 1.5);
  else if (key === '0') host.resetView();
  else if (key === 'Backspace' && host.path.length)
    applyDrill(host, host.path.slice(0, -1));
  else return key === 'Escape' && handleEscape(host);
  return true;
}

/** Arrows pan the map itself and move between items when one has focus. */
export function handleKeyDown(host: GeoMapHost, event: KeyboardEvent): void {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const { key } = event;
  const target = getTarget(event);
  const isItem = target.key !== undefined || target.marker !== undefined;
  if (key.startsWith('Arrow')) {
    if (isItem) void focusNeighbour(host, key as Arrow, target);
    else {
      const { width, height } = host.getSize();
      const { view } = host;
      const [sx, sy] = {
        ArrowLeft: [1, 0],
        ArrowRight: [-1, 0],
        ArrowUp: [0, 1],
        ArrowDown: [0, -1],
      }[key as Arrow] as [number, number];
      const moved = setMapView(host, {
        k: view.k,
        x: view.x + sx * width * 0.1,
        y: view.y + sy * height * 0.1,
      });
      if (!moved) return;
    }
  } else if (isItem && (key === 'Enter' || key === ' ')) {
    (event.target as Element).dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
  } else if (!handleCommandKey(host, key)) return;
  event.preventDefault();
}
