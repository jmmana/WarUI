/* Arrows, Enter, zoom keys, back and Escape; arrows along the toolbar. */
import { findNeighbour } from '@warlockcode/warui-core/geo/view';
import { handleFeatureCall } from '../../../base/handle-feature-call.js';
import {
  applyBack,
  applyZoom,
  getScreenPoint,
  setMapView,
} from '../geo-map-actions.js';
import type { GeoMapHost } from '../geo-map-host.js';
import type { GeoTarget } from '../geo-map-input.js';

type Arrow = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight';

const PAN: Record<Arrow, [number, number]> = {
  ArrowLeft: [1, 0],
  ArrowRight: [-1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};

/** Pans so that a world point is inside the shown area. */
function syncViewToPoint(
  host: GeoMapHost,
  point: readonly [number, number],
): void {
  const { width, height } = host.getSize();
  const [x, y] = getScreenPoint(host, point);
  if (x >= 0 && x <= width && y >= 0 && y <= height) return;
  const { view } = host;
  setMapView(host, {
    k: view.k,
    x: view.x + width / 2 - x,
    y: view.y + height / 2 - y,
  });
}

/** Focuses the item an arrow key leads to and brings it into view. */
async function focusNeighbour(
  host: GeoMapHost,
  key: Arrow,
  from: GeoTarget,
): Promise<void> {
  const layers = host.feature<typeof import('./layers.js')>('layers');
  let selector: string;
  let center: [number, number];
  if (from.key !== undefined) {
    const { regions } = host.model;
    const at = regions.findIndex((r) => r.id === from.key);
    const centers = regions.map((r) => r.center);
    const next = regions[findNeighbour(centers, at, key)];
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

/** Moves the zoomed map by a tenth of its size. */
function applyPan(host: GeoMapHost, key: Arrow): boolean {
  const { width, height } = host.getSize();
  const { k, x, y } = host.view;
  const [sx, sy] = PAN[key];
  return setMapView(host, {
    k,
    x: x + sx * width * 0.1,
    y: y + sy * height * 0.1,
  });
}

/** Escape closes the tooltip, then the selection, then goes up a level. */
function handleEscape(host: GeoMapHost): boolean {
  if (host.tip) host.tip = null;
  else if (host.selected.length)
    handleFeatureCall<typeof import('./selection.js')>(
      host,
      'selection',
      (selection) => selection.setSelected(host, []),
    );
  else if (host.path.length) applyBack(host);
  else return false;
  return true;
}

/** Zoom, reset and back keys, valid anywhere on the map. */
function handleCommandKey(host: GeoMapHost, key: string): boolean {
  if (key === '+' || key === '=') applyZoom(host, 1.5);
  else if (key === '-') applyZoom(host, 1 / 1.5);
  else if (key === '0') host.resetView();
  else if (key === 'Backspace' && host.path.length) applyBack(host);
  else return key === 'Escape' && handleEscape(host);
  return true;
}

/**
 * Arrows pan the map itself and move between items when one has focus.
 * True when the key was used.
 */
export function handleKey(
  host: GeoMapHost,
  key: string,
  target: GeoTarget,
): boolean {
  const isItem = target.key !== undefined || target.marker !== undefined;
  if (key.startsWith('Arrow')) {
    if (!isItem) return applyPan(host, key as Arrow);
    void focusNeighbour(host, key as Arrow, target);
    return true;
  }
  if (isItem && (key === 'Enter' || key === ' ')) {
    target.node!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    return true;
  }
  return handleCommandKey(host, key);
}

/**
 * Arrows, Home and End along the toolbar. In a right-to-left language the right
 * arrow goes to the control on the right, unless `mirrorToolbarKeys` is off.
 */
export function handleToolbarKey(host: GeoMapHost, event: KeyboardEvent): void {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const bar = event.currentTarget as HTMLElement;
  const buttons = [
    ...bar.querySelectorAll<HTMLButtonElement>('button:not([disabled])'),
  ];
  const at = buttons.indexOf(event.target as HTMLButtonElement);
  const isMirrored =
    host.mirrorToolbarKeys && getComputedStyle(bar).direction === 'rtl';
  const forward = isMirrored ? 'ArrowLeft' : 'ArrowRight';
  const back = isMirrored ? 'ArrowRight' : 'ArrowLeft';
  const next = {
    [forward]: (at + 1) % buttons.length,
    [back]: (at - 1 + buttons.length) % buttons.length,
    Home: 0,
    End: buttons.length - 1,
  }[event.key];
  if (at < 0 || next === undefined) return;
  event.preventDefault();
  buttons[next]!.focus();
}
