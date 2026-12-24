/* Clicks, focus and keys: the input that must not be lost while code arrives. */
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import { handleRegion } from './geo-map-actions.js';
import type { GeoMapHost } from './geo-map-host.js';

export interface GeoTarget {
  node: SVGElement | null;
  key: string | undefined;
  marker: number | undefined;
}

/** Keys the map answers to. */
const KEYS = /^(Arrow(Up|Down|Left|Right)|Enter|[ +=0-]|Backspace|Escape)$/;

/** The region, marker or flow under an element. */
export function getTarget(element: EventTarget | null): GeoTarget {
  const node =
    (element as Element | null)?.closest<SVGElement>(
      '[data-key], [data-marker], [data-flow]',
    ) ?? null;
  const marker = node?.dataset['marker'];
  return {
    node,
    key: node?.dataset['key'],
    marker: marker === undefined ? undefined : Number(marker),
  };
}

/** Remembers which item has the focus, for the single tab stop. */
export function handleFocusIn(host: GeoMapHost, event: FocusEvent): void {
  const { key, marker } = getTarget(event.target);
  if (key !== undefined) host.focusKey = key;
  if (marker !== undefined) host.markerFocus = marker;
}

/** Chooses a region or a marker. */
export function handleClick(host: GeoMapHost, event: MouseEvent): void {
  if (host.isDragged) return;
  const { key, marker } = getTarget(event.target);
  if (key !== undefined) {
    host.focusKey = key;
    handleRegion(host, key);
  } else if (marker !== undefined) {
    host.markerFocus = marker;
    host
      .feature<typeof import('./features/layers.js')>('layers')
      ?.handleMarker(host, marker);
  }
}

/** Says that the move to come is the user's, though its key was pressed before. */
function handleLateKey(host: GeoMapHost): void {
  host.renderRoot.dispatchEvent(new Event('war-user-key'));
}

/** Hands any key to the bindings, keeping a plain one from the page meanwhile. */
function handleBoundKey(host: GeoMapHost, event: KeyboardEvent): void {
  const target = getTarget(event.target);
  if (!host.feature('bindings') && !event.ctrlKey && !event.metaKey)
    if (KEYS.test(event.key)) event.preventDefault();
  handleFeatureCall<typeof import('./features/bindings.js')>(
    host,
    'bindings',
    (bindings) => {
      handleLateKey(host);
      bindings.handleKey(host, event, target);
    },
  );
}

/** Hands a key to the keyboard code, keeping it from the page meanwhile. */
export function handleKeyDown(host: GeoMapHost, event: KeyboardEvent): void {
  const { key } = event;
  // Keys of the application: the bindings decide, modifiers included.
  if (host.interactionOptions) {
    handleBoundKey(host, event);
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey || !KEYS.test(key)) return;
  const target = getTarget(event.target);
  const loaded =
    host.feature<typeof import('./features/keyboard.js')>('keyboard');
  if (loaded) {
    if (loaded.handleKey(host, key, target)) event.preventDefault();
    return;
  }
  event.preventDefault();
  handleFeatureCall<typeof import('./features/keyboard.js')>(
    host,
    'keyboard',
    (keyboard) => {
      handleLateKey(host);
      keyboard.handleKey(host, key, target);
    },
  );
}
