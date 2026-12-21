import { getImageViewerHost } from './image-viewer-host.js';
import { ImageViewerBaseDiagnostics } from './image-viewer-base-diagnostics.js';

/** Keyboard and pointer handling of the image viewer. */
export abstract class ImageViewerBaseInput extends ImageViewerBaseDiagnostics {
  /** Handles the keyboard shortcuts of the viewer: pan, navigate, zoom, rotate and close. @exception default-path */
  private readonly key = (event: KeyboardEvent): void => {
    const host = getImageViewerHost(this);
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const step = this.direction === 'rtl' ? -1 : 1;
    const arrows: Record<string, [number, number]> = {
      ArrowLeft: [1, 0],
      ArrowRight: [-1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
    };
    const pan = arrows[event.key];
    if (pan && host.zoom > 1)
      this.setView({
        x: host.view.x + pan[0] * 40,
        y: host.view.y + pan[1] * 40,
      });
    else if (event.key === 'ArrowRight') this.go(host.index + step);
    else if (event.key === 'ArrowLeft') this.go(host.index - step);
    else if (event.key === 'Home') this.go(0);
    else if (event.key === 'End') this.go(this.shown.length - 1);
    else if (event.key === '+' || event.key === '=') this.zoomBy(1);
    else if (event.key === '-') this.zoomBy(-1);
    else if (event.key === '0') this.reset();
    else if (event.key === 'r') this.rotate();
    else if (event.key === 'Escape') {
      host.menu = null;
      host.open = false;
    } else return;
    event.preventDefault();
  };


  private down(event: PointerEvent): void {
    const host = getImageViewerHost(this);
    if (host.annotating) {
      const box = (event.currentTarget as Element).getBoundingClientRect();
      this.addNote({
        x: (event.clientX - box.left) / (box.width || 1),
        y: (event.clientY - box.top) / (box.height || 1),
        text: String(Object.values(host.notes).flat().length + 1),
      });
      return;
    }
    host.pointers.set(event.pointerId, [event.clientX, event.clientY]);
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
  }


  private drag(event: PointerEvent): void {
    const host = getImageViewerHost(this);
    const from = host.pointers.get(event.pointerId);
    if (!from) return;
    const now: [number, number] = [event.clientX, event.clientY];
    const other = [...host.pointers].find(
      ([id]) => id !== event.pointerId,
    )?.[1];
    if (other) {
      const before = Math.hypot(from[0] - other[0], from[1] - other[1]);
      const after = Math.hypot(now[0] - other[0], now[1] - other[1]);
      if (before) this.setView({ zoom: host.zoom * (after / before) });
    } else if (host.zoom > 1)
      this.setView({
        x: host.view.x + now[0] - from[0],
        y: host.view.y + now[1] - from[1],
      });
    else if (Math.abs(now[0] - from[0]) > 60) {
      // A swipe on a fitted image changes it.
      host.pointers.clear();
      this.go(host.index + (now[0] < from[0] ? 1 : -1));
      return;
    } else return;
    host.pointers.set(event.pointerId, now);
  }
}
