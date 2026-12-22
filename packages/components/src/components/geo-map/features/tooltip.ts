/* The tooltip on hover and focus. */
import { css, html, nothing } from 'lit';
import { cssomStyle } from '../../../base/cssom-style.js';
import { getScreenPoint } from '../geo-map-actions.js';
import { formatGeoValue, getRegionDetail } from '../geo-map-data.js';
import type { GeoMapHost, GeoTip } from '../geo-map-host.js';
import { getTarget } from '../geo-map-input.js';

export const styles = css`
  .tooltip {
    white-space: nowrap;
    direction: inherit;
  }
  .tooltip.below {
    translate: -50% 12px;
  }
`;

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
  const { node, key, marker } = getTarget(event.target);
  if (!node || host.noTooltip) return;
  const layers = host.feature<typeof import('./layers.js')>('layers');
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

/** Listens on the shadow root for the pointer and the focus. */
export function createController(host: GeoMapHost): object {
  const root = host.renderRoot;
  let isPressed = false;
  const isOnMap = (node: EventTarget | null) =>
    !!(node as Element | null)?.closest?.('svg[part="svg"]');
  const close = (event: Event) => {
    const { target, relatedTarget } = event as PointerEvent;
    if (isOnMap(target) && !isOnMap(relatedTarget)) host.tip = null;
  };
  root.addEventListener('pointerdown', () => (isPressed = true));
  root.addEventListener('pointerup', () => (isPressed = false));
  root.addEventListener('pointercancel', () => (isPressed = false));
  root.addEventListener('pointerover', (event) => {
    const svg = (event.target as Element).closest('svg[part="svg"]');
    const pointer = event as PointerEvent;
    if (!svg || pointer.buttons) return;
    const box = svg.getBoundingClientRect();
    const ratio = box.width ? host.getSize().width / box.width : 1;
    openTip(host, event, [
      (pointer.clientX - box.left) * ratio,
      (pointer.clientY - box.top) * ratio,
    ]);
  });
  root.addEventListener('pointerout', close);
  // Pointer focus keeps the tooltip where the pointer is.
  root.addEventListener('focusin', (event) => {
    if (!isPressed && isOnMap(event.target)) openTip(host, event);
  });
  root.addEventListener('focusout', close);
  return {};
}

/** The tooltip, placed by shares of the drawing so it follows any size. */
export function render(host: GeoMapHost) {
  const { tip } = host;
  if (!tip) return nothing;
  const { width, height } = host.getSize();
  const share = Math.max(12, Math.min(88, (tip.x / width) * 100));
  return html`<div
    class="tooltip ${tip.y < 60 ? 'below' : ''}"
    part="tooltip"
    role="tooltip"
    style=${cssomStyle({
      left: `${share}%`,
      top: `${(tip.y / height) * 100}%`,
    })}
  >
    <strong><bdi>${tip.title}</bdi></strong>
    ${tip.lines.map((line) => html`<div><bdi>${line}</bdi></div>`)}
  </div>`;
}
