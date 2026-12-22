import { getImageComparerHost } from './image-comparer-host.js';
import { ImageComparerBaseCompare } from './image-comparer-base-compare.js';

/** Keyboard and pointer handling of the image comparer. */
export abstract class ImageComparerBaseInput extends ImageComparerBaseCompare {
  /** Moves the divider with the keyboard, flipping direction for right-to-left. @exception default-path */
  private readonly key = (event: KeyboardEvent): void => {
    const host = getImageComparerHost(this);
    const sign = this.direction === 'rtl' ? -1 : 1;
    const moves: Record<string, number> = {
      ArrowRight: host.step * sign,
      ArrowLeft: -host.step * sign,
      ArrowDown: host.step,
      ArrowUp: -host.step,
      PageDown: 10,
      PageUp: -10,
      Home: -100,
      End: 100,
    };
    const by = moves[event.key];
    if (by !== undefined) this.setPosition(host.position + by, 'keyboard');
    else if (event.key === ' ') host.other = !host.other;
    else return;
    event.preventDefault();
  };


  private spot(event: PointerEvent): { x: number; y: number; box: DOMRect } {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / (box.width || 400)) * 100,
      y: ((event.clientY - box.top) / (box.height || 250)) * 100,
      box,
    };
  }


  private follow(event: PointerEvent): void {
    const host = getImageComparerHost(this);
    const { x, y } = this.spot(event);
    this.setPosition(host.orientation === 'vertical' ? y : x, 'pointer');
  }


  private down(event: PointerEvent): void {
    const host = getImageComparerHost(this);
    const { x, y } = this.spot(event);
    host.hintGone = true;
    if (host.annotating)
      return this.addNote({ x, y, text: String(host.notes.length + 1) });
    if (host.measure) {
      host.points = [
        ...(host.points.length === 1 ? host.points : []),
        [event.clientX, event.clientY],
      ];
      return;
    }
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    const onHandle = (event.composedPath()[0] as Element).closest?.('.divider');
    if (host.view.zoom > 1 && !onHandle) {
      host.panFrom = [event.clientX, event.clientY];
      return;
    }
    if (host.dragMode === 'handle' && !onHandle) return;
    host.autoplay = false;
    host.dragging = true;
    this.send('drag-start', { position: host.position });
    this.follow(event);
  }


  private sampling = 0;


  private sample(event: PointerEvent): void {
    const host = getImageComparerHost(this);
    if (!host.sampleColor) return;
    const { x, y } = this.spot(event);
    const id = ++this.sampling;
    void this.sampleAt(x / 100, y / 100).then((colors) => {
      if (id === this.sampling && colors) host.samples = colors;
    });
  }


  private move(event: PointerEvent): void {
    const host = getImageComparerHost(this);
    this.sample(event);
    const { x, y } = this.spot(event);
    if (host.crosshair || host.mode === 'lens') host.pointerAt = { x, y };
    if (host.panFrom) {
      this.setView({
        x: host.view.x + event.clientX - host.panFrom[0],
        y: host.view.y + event.clientY - host.panFrom[1],
      });
      host.panFrom = [event.clientX, event.clientY];
    } else if (host.dragging || host.dragMode === 'hover') this.follow(event);
  }


  private up(): void {
    const host = getImageComparerHost(this);
    host.panFrom = null;
    if (!host.dragging) return;
    host.dragging = false;
    this.send('drag-end', { position: host.position });
  }
}
