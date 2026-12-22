import { HOME_VIEW, type WarImageViewerMark, type WarImageViewerItem } from './image-viewer-types.js';
import { getImageViewerHost } from './image-viewer-host.js';
import { ImageViewerBaseNavigation } from './image-viewer-base-navigation.js';

/** Zoom, rotation, flipping, slideshow and marks of the image viewer. */
export abstract class ImageViewerBaseTransform extends ImageViewerBaseNavigation {
  /** Stays in the core because the public API reads zoomBy synchronously. @exception sync-public-contract */
  zoomBy(direction: 1 | -1): void {
    const host = getImageViewerHost(this);
    const levels = host.zoomLevels.split(/\s+/).map(Number);
    const next =
      direction > 0
        ? levels.find((n) => n > host.zoom + 0.001)
        : levels.reverse().find((n) => n < host.zoom - 0.001);
    this.setView({
      zoom: next ?? (direction > 0 ? host.maxZoom : host.minZoom),
    });
  }


  /** Centres a point of the image, given as fractions, at a zoom. @exception sync-public-contract */
  zoomTo(x: number, y: number, zoom: number): void {
    const box = this.shadowRoot?.querySelector('.stage');
    const width = box?.clientWidth ?? 0;
    const height = box?.clientHeight ?? 0;
    this.setView({
      zoom,
      x: (0.5 - x) * width * zoom,
      y: (0.5 - y) * height * zoom,
    });
  }


  /** Stays in the core because the public API reads rotate synchronously. @exception sync-public-contract */
  rotate(degrees = 90): void {
    const host = getImageViewerHost(this);
    this.setView({ rotation: (host.view.rotation + degrees) % 360 });
  }


  /** Stays in the core because the public API reads flip synchronously. @exception sync-public-contract */
  flip(axis: 'x' | 'y' = 'x'): void {
    const host = getImageViewerHost(this);
    this.setView(
      axis === 'x' ? { flipX: !host.view.flipX } : { flipY: !host.view.flipY },
    );
  }


  /** Stays in the core because the public API reads reset synchronously. @exception sync-public-contract */
  reset(): void {
    const host = getImageViewerHost(this);
    host.zoom = 1;
    host.view = { ...HOME_VIEW };
  }


  /** Stays in the core because the public API reads play synchronously. @exception sync-public-contract */
  play(): void {
    const host = getImageViewerHost(this);
    host.playing = true;
  }


  /** Stays in the core because the public API reads pause synchronously. @exception sync-public-contract */
  pause(): void {
    const host = getImageViewerHost(this);
    host.playing = false;
  }


  /** Changes selection, favourite, rating, flag, tags, comments or deletion. @exception sync-public-contract */
  mark(change: WarImageViewerMark, src = this.current?.src): void {
    const host = getImageViewerHost(this);
    if (!src) return;
    host.marks = { ...host.marks, [src]: { ...host.marks[src], ...change } };
    host.save();
    this.send('mark', { src, ...change });
  }


  /** Stays in the core because the public API reads selection synchronously. @exception sync-public-contract */
  get selection(): WarImageViewerItem[] {
    const host = getImageViewerHost(this);
    return host.items.filter((item) => host.marks[item.src]?.selected);
  }


  /** Moves an image to another place in the set. @exception sync-public-contract */
  move(from: number, to: number): void {
    const host = getImageViewerHost(this);
    const next = [...host.items];
    const [item] = next.splice(from, 1);
    if (!item) return;
    next.splice(to, 0, item);
    host.items = next;
    this.send('mark', { order: next.map((i) => i.src) });
  }
}
