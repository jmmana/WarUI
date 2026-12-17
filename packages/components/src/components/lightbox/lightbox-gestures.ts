import type { WarLightboxCause } from './lightbox-types.js';
import type { LightboxHost } from './lightbox-host.js';
import type { WarLightbox } from './war-lightbox.js';

/** Executes run for WarLightbox. */
export function run(host: LightboxHost, action: string, cause: WarLightboxCause): void {
  if (action === 'next') host.next(cause);
  else if (action === 'previous') host.previous(cause);
  else if (action === 'first') host.goTo(0, cause);
  else if (action === 'last') host.goTo(host.slides.length - 1, cause);
  else if (action === 'zoom-in') host.zoomIn();
  else if (action === 'zoom-out') host.zoomOut();
  else if (action === 'fit') host.resetView();
  else if (action === 'rotate') host.rotate();
  else if (action === 'info') host.toggleInfo();
  else if (action === 'fullscreen')
    void (host.expanded ? host.exitFullscreen() : host.enterFullscreen());
  else if (action === 'help') host.showHelp();
  else if (action === 'play')
    if (host.playing) host.pause();
    else host.play();
  else if (action === 'close') host.close(cause);
  else if (action.startsWith('pan-'))
    host.panBy(
      action === 'pan-left' ? 40 : action === 'pan-right' ? -40 : 0,
      action === 'pan-up' ? 40 : action === 'pan-down' ? -40 : 0,
    );
}

/** Executes spread for WarLightbox. */
export function spread(host: LightboxHost): number {
  const [a, b] = [...host.pointers.values()];
  return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
}

/** Executes onPointerDown for WarLightbox. */
export function onPointerDown(host: LightboxHost, event: PointerEvent): void {
  const target = event.composedPath()[0] as Element;
  if (target.closest('button, input, a, video, audio, iframe')) return;
  host.pointers.set(event.pointerId, {
    x: event.clientX,
    y: event.clientY,
  });
  (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
  host.drag = {
    x: event.clientX,
    y: event.clientY,
    viewX: host.view.x,
    viewY: host.view.y,
    pan: Number(
      host.renderRoot.querySelector<HTMLElement>('.panorama')?.dataset[
        'offset'
      ] ?? 0,
    ),
    distance: host.spread(),
    zoom: host.view.zoom,
    vx: 0,
    vy: 0,
    at: event.timeStamp,
  };
}

/** Executes allows for WarLightbox. */
export function allows(host: LightboxHost, gesture: 'swipe' | 'pan' | 'close'): boolean {
  return !host.gestures || host.gestures.includes(gesture);
}

/** Executes onPointerMove for WarLightbox. */
export function onPointerMove(host: LightboxHost, event: PointerEvent): void {
  if (host.inspector) host.inspect(event);
  const drag = host.drag;
  const last = host.pointers.get(event.pointerId);
  if (!drag || !last) return;
  const elapsed = Math.max(1, event.timeStamp - drag.at);
  drag.vx = (event.clientX - last.x) / elapsed;
  drag.vy = (event.clientY - last.y) / elapsed;
  drag.at = event.timeStamp;
  host.pointers.set(event.pointerId, {
    x: event.clientX,
    y: event.clientY,
  });
  if (host.pointers.size === 2 && drag.distance) {
    host.zoomTo((drag.zoom * host.spread()) / drag.distance);
    return;
  }
  const dx = event.clientX - drag.x;
  const panorama = host.renderRoot.querySelector<HTMLElement>('.panorama');
  if (panorama) {
    panorama.dataset['offset'] = String(drag.pan + dx);
    panorama.style.backgroundPositionX = `${drag.pan + dx}px`;
    return;
  }
  if (host.view.zoom > 1 && host.allows('pan'))
    host.setView({
      ...host.view,
      x: drag.viewX + dx,
      y: drag.viewY + event.clientY - drag.y,
    });
}

/** Executes onPointerUp for WarLightbox. */
export function onPointerUp(host: LightboxHost, event: PointerEvent): void {
  const drag = host.drag;
  host.pointers.delete(event.pointerId);
  if (!drag || host.pointers.size) return;
  host.drag = null;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (host.renderRoot.querySelector('.panorama')) return;
  let won = 'tap';
  if (host.view.zoom > 1) {
    won = host.allows('pan') ? 'pan' : 'none';
    if (host.inertia && won === 'pan' && Math.hypot(drag.vx, drag.vy) > 0.2)
      host.glide(drag.vx * 16, drag.vy * 16);
  } else if (
    Math.abs(dx) > Math.abs(dy) &&
    Math.abs(dx) >= host.dragThreshold
  ) {
    won = host.swipe && host.allows('swipe') ? 'swipe' : 'none';
    if (won === 'swipe') {
      const forward = host.direction === 'rtl' ? dx > 0 : dx < 0;
      if (forward) host.next('swipe');
      else host.previous('swipe');
    }
  } else if (dy >= host.dragThreshold) {
    won = host.closeOnSwipe && host.allows('close') ? 'close' : 'none';
    if (won === 'close') host.close('swipe');
  }
  host.send('gesture', { won, dx: Math.round(dx), dy: Math.round(dy) });
}

/** Executes glide for WarLightbox. */
export function glide(host: LightboxHost, vx: number, vy: number): void {
  if (Math.hypot(vx, vy) < 0.5 || host.motion === 'reduce') return;
  host.panBy(vx, vy);
  host.later('glide', () => host.glide(vx * 0.85, vy * 0.85), 16);
}

/** Executes onDoubleClick for WarLightbox. */
export function onDoubleClick(host: LightboxHost, event: MouseEvent): void {
  if (host.doubleTap === 'none' || !host.canZoom) return;
  const box = host.stageBox;
  const x = box ? event.clientX - box.x - box.width / 2 : 0;
  const y = box ? event.clientY - box.y - box.height / 2 : 0;
  if (host.doubleTap === 'toggle' && host.view.zoom > 1) host.resetView();
  else host.zoomTo(host.view.zoom * 2, x, y);
}

/** Executes onWheel for WarLightbox. */
export function onWheel(host: LightboxHost, event: WheelEvent): void {
  if (!host.wheelZoom || !host.canZoom) return;
  event.preventDefault();
  const box = host.stageBox;
  host.zoomTo(
    host.view.zoom * (event.deltaY < 0 ? 1.2 : 1 / 1.2),
    box ? event.clientX - box.x - box.width / 2 : 0,
    box ? event.clientY - box.y - box.height / 2 : 0,
  );
}
