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
}
