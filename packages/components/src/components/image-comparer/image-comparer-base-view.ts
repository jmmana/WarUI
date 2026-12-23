import { HOME_VIEW, type WarImageComparerView } from './image-comparer-types.js';
import { getImageComparerHost } from './image-comparer-host.js';
import { ImageComparerBaseState } from './image-comparer-base-state.js';

/** Divider position, view state and review decisions of the image comparer.
 *
 * @fires war-change - The position changed. Detail: `{ position, cause }`.
 * @fires war-drag-start - Dragging began.
 * @fires war-drag-end - Dragging ended.
 * @fires war-view - Zoom, pan or rotation changed.
 * @fires war-compare - A comparison finished. Detail: the result.
 * @fires war-review - A pair was approved or rejected.
 */
export abstract class ImageComparerBaseView extends ImageComparerBaseState {
  /** Moves the divider, keeping limits and snap points. */
  setPosition(value: number, cause = 'api'): void {
    const host = getImageComparerHost(this);
    let next = Math.min(host.max, Math.max(host.min, value));
    const stops = host.snap.split(/\s+/).filter(Boolean).map(Number);
    const near = stops.find((stop) => Math.abs(stop - next) <= 4);
    if (near !== undefined) next = near;
    next = Math.round(next * 10) / 10;
    if (next === host.position) return;
    host.position = next;
    this.store(next);
    this.remember(`${next}%`);
    this.send('change', { position: next, cause });
  }


  reset(): void {
    const host = getImageComparerHost(this);
    host.view = { ...HOME_VIEW };
    host.views = [];
    host.other = false;
    this.setPosition(host.start, 'reset');
  }


  getView(): WarImageComparerView {
    const host = getImageComparerHost(this);
    return { ...host.view };
  }


  /** Zoom, pan, rotation and flip apply to both images. */
  setView(next: Partial<WarImageComparerView>): void {
    const host = getImageComparerHost(this);
    const view = { ...host.view, ...next };
    view.zoom = Math.min(8, Math.max(1, view.zoom));
    if (view.zoom === 1) view.x = view.y = 0;
    host.views.push(host.view);
    if (host.views.length > 20) host.views.shift();
    host.view = view;
    this.send('view', view);
  }


  /** Returns to the previous view. */
  back(): boolean {
    const host = getImageComparerHost(this);
    const view = host.views.pop();
    if (!view) return false;
    host.view = view;
    return true;
  }


  play(): void {
    const host = getImageComparerHost(this);
    host.autoplay = true;
  }


  pause(): void {
    const host = getImageComparerHost(this);
    host.autoplay = false;
  }


  go(index: number): void {
    const host = getImageComparerHost(this);
    const pair = host.pairs[index];
    if (!pair) return;
    host.index = index;
    host.beforeSrc = pair.before;
    host.afterSrc = pair.after;
    host.result = null;
    this.count('pair');
  }


  decide(status: 'approved' | 'rejected'): void {
    const host = getImageComparerHost(this);
    host.pairs = host.pairs.map((pair, i) =>
      i === host.index ? { ...pair, status } : pair,
    );
    this.send('review', { index: host.index, status });
  }
}
