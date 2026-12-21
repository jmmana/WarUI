import type { WarImageViewerItem, WarImageViewerView } from './image-viewer-types.js';
import { getImageViewerHost } from './image-viewer-host.js';
import { ImageViewerBaseState } from './image-viewer-base-state.js';

/** Shown image, navigation and view state of the image viewer.
 *
 * @fires war-change - The shown image changed. Detail: `{ index }`.
 * @fires war-zoom - The view changed. Detail: the view.
 * @fires war-mark - Selection, rating, tags, comments or deletion changed.
 * @fires war-action - Cancelable; download, print or share is about to run.
 * @fires war-annotate - A note was added.
 */
export abstract class ImageViewerBaseNavigation extends ImageViewerBaseState {
  /** Images after album, filter, sorting and deletion. @exception default-path */
  get shown(): WarImageViewerItem[] {
    const host = getImageViewerHost(this);
    const source = this.adapt<WarImageViewerItem[]>(host.items, host.items);
    const wanted = host.filter.toLocaleLowerCase(this.language);
    const list = source.filter((item) => {
      const mark = host.marks[item.src];
      const text = [
        item.alt,
        item.caption,
        ...(item.tags ?? []),
        ...(mark?.tags ?? []),
      ]
        .join(' ')
        .toLocaleLowerCase(this.language);
      return (
        !mark?.deleted &&
        (!host.album || item.album === host.album) &&
        (!wanted || text.includes(wanted))
      );
    });
    if (host.sort === 'rating')
      list.sort(
        (a, b) =>
          (host.marks[b.src]?.rating ?? 0) - (host.marks[a.src]?.rating ?? 0),
      );
    else if (host.sort) {
      const key = host.sort === 'name' ? 'alt' : 'date';
      const collator = new Intl.Collator(this.language, { numeric: true });
      list.sort((a, b) => collator.compare(a[key] ?? '', b[key] ?? ''));
    }
    return list;
  }


  /** Returns the image on screen. @exception default-path */
  get current(): WarImageViewerItem | undefined {
    const host = getImageViewerHost(this);
    return this.shown[host.index];
  }


  /** Stays in the core because the public API reads go synchronously. @exception sync-public-contract */
  go(index: number): boolean {
    const host = getImageViewerHost(this);
    const count = this.shown.length;
    if (!count) return false;
    const next = host.loop
      ? (index + count) % count
      : Math.min(count - 1, Math.max(0, index));
    if (next === host.index) return false;
    host.index = next;
    if (!host.keepView) host.reset();
    host.ready = false;
    this.count('navigate');
    const name = this.current?.alt ?? '';
    this.remember(name);
    this.speak(this.text('viewerPosition', { index: next + 1, count, name }));
    if (host.hashKey)
      this.ownerDocument.defaultView?.history.replaceState(
        null,
        '',
        `#${host.hashKey}=${next + 1}`,
      );
    this.save();
    this.send('change', { index: next });
    return true;
  }


  /** Stays in the core because the public API reads next synchronously. @exception sync-public-contract */
  next(): boolean {
    const host = getImageViewerHost(this);
    return this.go(host.index + 1);
  }


  /** Stays in the core because the public API reads previous synchronously. @exception sync-public-contract */
  previous(): boolean {
    const host = getImageViewerHost(this);
    return this.go(host.index - 1);
  }


  /** Stores the view state for the public zoom, pan and navigation methods. @exception sync-public-contract */
  private save(): void {
    const host = getImageViewerHost(this);
    this.store({ index: host.index, marks: host.marks });
  }


  /** Stays in the core because the public API reads getView synchronously. @exception sync-public-contract */
  getView(): WarImageViewerView {
    const host = getImageViewerHost(this);
    return { ...host.view, zoom: host.zoom };
  }


  /** Stays in the core because the public API reads setView synchronously. @exception sync-public-contract */
  setView(next: Partial<WarImageViewerView>): void {
    const host = getImageViewerHost(this);
    const zoom = Math.min(
      host.maxZoom,
      Math.max(host.minZoom, next.zoom ?? host.zoom),
    );
    const view = { ...host.view, ...next, zoom };
    if (zoom <= 1) view.x = view.y = 0;
    const changed = zoom !== host.zoom;
    host.zoom = zoom;
    host.view = view;
    if (changed)
      this.speak(
        this.text('viewerZoomed', { percent: Math.round(zoom * 100) }),
        'verbose',
      );
    this.send('zoom', view);
  }
}
