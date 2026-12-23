/* What counts as the user taking the map over, and a tab that is hidden. */
import type { GeoMapHost } from './geo-map-host.js';

const GESTURES = ['pointerdown', 'wheel', 'keydown', 'click'];
/** Where a gesture moves the map: the drawing and its zoom buttons. */
const CAMERA = 'svg[part="svg"], .toolbar';

/** Calls `interrupt` on a gesture or when the page is hidden. */
export function createInterruptListener(
  host: GeoMapHost,
  interrupt: () => void,
): () => void {
  const root = host.renderRoot;
  const document = (host as unknown as Node).ownerDocument!;
  const onGesture = (event: Event) => {
    if ((event.target as Element).closest?.(CAMERA)) interrupt();
  };
  const onHidden = () => {
    if (document.visibilityState === 'hidden') interrupt();
  };
  for (const name of GESTURES) root.addEventListener(name, onGesture, true);
  document.addEventListener('visibilitychange', onHidden);
  return () => {
    for (const name of GESTURES)
      root.removeEventListener(name, onGesture, true);
    document.removeEventListener('visibilitychange', onHidden);
  };
}
