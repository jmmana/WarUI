import type { WarImageViewerNote } from './image-viewer-types.js';
import { getImageViewerHost } from './image-viewer-host.js';
import { ImageViewerBaseTransform } from './image-viewer-base-transform.js';

/** Adding files and notes, download, print, share and fullscreen of the image viewer. */
export abstract class ImageViewerBaseActions extends ImageViewerBaseTransform {
  /** Adds local files; they stay in the browser. */
  addFiles(files: Iterable<File>): void {
    const host = getImageViewerHost(this);
    const added = [...files]
      .filter((file) => file.type.startsWith('image/'))
      .map((file) => ({ src: URL.createObjectURL(file), alt: file.name }));
    host.items = [...host.items, ...added];
  }


  addNote(note: WarImageViewerNote): void {
    const host = getImageViewerHost(this);
    const src = this.current?.src;
    if (!src) return;
    host.notes = { ...host.notes, [src]: [...(host.notes[src] ?? []), note] };
    this.send('annotate', { src, note });
  }


  private action(name: 'download' | 'print' | 'share'): boolean {
    const host = getImageViewerHost(this);
    const item = this.current;
    if (!item || host.protect || host.permissions?.[name] === false)
      return false;
    if (!this.send('action', { name, src: item.src }, true)) return false;
    return true;
  }


  download(src = this.current?.src): void {
    if (!src || !this.action('download')) return;
    const link = this.ownerDocument.createElement('a');
    link.href = src;
    link.download = this.current?.alt || 'image';
    link.click();
  }


  /** Prints the given images, one per page. */
  print(items = this.current ? [this.current] : []): void {
    if (!this.action('print')) return;
    const win = this.ownerDocument.defaultView?.open('', '_blank');
    if (!win) return;
    for (const item of items) {
      const figure = win.document.createElement('figure');
      figure.style.breakAfter = 'page';
      const image = win.document.createElement('img');
      image.src = new URL(item.src, this.ownerDocument.baseURI).href;
      image.style.maxWidth = '100%';
      const caption = win.document.createElement('figcaption');
      caption.textContent = item.caption ?? item.alt ?? '';
      figure.append(image, caption);
      win.document.body.append(figure);
    }
    win.addEventListener('load', () => win.print?.());
    win.document.close();
  }


  async share(): Promise<string> {
    const item = this.current;
    if (!item || !this.action('share')) return '';
    const url = new URL(item.src, this.ownerDocument.baseURI).href;
    const nav = this.ownerDocument.defaultView?.navigator;
    if (nav?.share) await nav.share({ url }).catch(() => {});
    else await nav?.clipboard?.writeText(url).catch(() => {});
    return url;
  }


  async toggleFullscreen(): Promise<void> {
    const doc = this.ownerDocument;
    if (doc.fullscreenElement) await doc.exitFullscreen();
    else await this.requestFullscreen?.().catch(() => {});
  }
}
