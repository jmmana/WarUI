import { type WarImageMetadata, sniffFormat, readExif, pixelText } from './image-tools.js';
import { histogram, type WarImageChange, classifyChanges, textDiff, type WarTextChange } from './compare-tools.js';
import { getImageComparerHost } from './image-comparer-host.js';
import { ImageComparerBasePixels } from './image-comparer-base-pixels.js';

/** Metadata, histograms, sampling, change detection and lightbox of the image comparer. */
export abstract class ImageComparerBaseAnalysis extends ImageComparerBasePixels {
  /** Whether each side is still loading its image. */
  get loadState(): { before: boolean; after: boolean } {
    const host = getImageComparerHost(this);
    return {
      before:
        Boolean(host.beforeSrc) &&
        !host.loaded[host.beforeSrc] &&
        !host.beforeTiles,
      after:
        Boolean(host.afterSrc) &&
        !host.loaded[host.afterSrc] &&
        !host.afterTiles,
    };
  }


  /** What the file says about itself, read here: size, format, camera, date. */
  async readMetadata(side: 'before' | 'after'): Promise<WarImageMetadata> {
    const host = getImageComparerHost(this);
    const src = side === 'before' ? host.beforeSrc : host.afterSrc;
    const meta: WarImageMetadata = {};
    try {
      const response = await fetch(src);
      const buffer = await response.arrayBuffer();
      meta.bytes = buffer.byteLength;
      meta.format =
        sniffFormat(new Uint8Array(buffer)) ??
        response.headers.get('content-type') ??
        undefined;
      Object.assign(meta, readExif(buffer));
    } catch {
      // Not every source can be read as data; the picture still gives its size.
    }
    const Img = this.ownerDocument.defaultView?.Image;
    if (Img) {
      const size = await new Promise<{ width: number; height: number } | null>(
        (resolve) => {
          const image = new Img();
          image.onload = () =>
            resolve({ width: image.naturalWidth, height: image.naturalHeight });
          image.onerror = () => resolve(null);
          image.src = src;
        },
      );
      if (size) Object.assign(meta, size);
    }
    return meta;
  }


  /** Loads the metadata of both images when metadata is shown. @exception default-path */
  private async loadMetadata(): Promise<void> {
    const host = getImageComparerHost(this);
    if (!host.showMetadata || !host.beforeSrc || !host.afterSrc) return;
    const [before, after] = await Promise.all([
      this.readMetadata('before'),
      this.readMetadata('after'),
    ]);
    host.metadata = { before, after };
  }


  /** Counts of brightness of one side in `bins` steps. */
  async histogramOf(side: 'before' | 'after', bins = 32): Promise<number[]> {
    const host = getImageComparerHost(this);
    const data = await host.pixels(
      side === 'before' ? host.beforeSrc : host.afterSrc,
      100,
      63,
    );
    return histogram(data, bins);
  }


  /** Computes the histograms of both images when the histogram is shown. @exception default-path */
  private async loadHistogram(): Promise<void> {
    const host = getImageComparerHost(this);
    if (!host.showHistogram || !host.beforeSrc || !host.afterSrc) return;
    try {
      const [before, after] = await Promise.all([
        this.histogramOf('before'),
        this.histogramOf('after'),
      ]);
      host.hist = { before, after };
    } catch (error) {
      this.fail(error);
    }
  }


  /** Colour of both images at a point given as fractions (0 to 1) of the picture. */
  async sampleAt(
    x: number,
    y: number,
  ): Promise<{ before: string; after: string } | null> {
    const host = getImageComparerHost(this);
    try {
      const [a, b] = await Promise.all([
        host.pixels(host.beforeSrc, 200, 125),
        host.pixels(host.afterSrc, 200, 125),
      ]);
      const i =
        (Math.min(124, Math.floor(y * 125)) * 200 +
          Math.min(199, Math.floor(x * 200))) *
        4;
      return {
        before: pixelText(a.slice(i, i + 4)).hex,
        after: pixelText(b.slice(i, i + 4)).hex,
      };
    } catch {
      return null;
    }
  }


  /**
   * Finds added, removed and moved parts by comparing the two images on this
   * device. Boxes are drawn on the picture; `textDiff()` covers text given by the host.
   */
  async detectChanges(): Promise<WarImageChange[]> {
    const host = getImageComparerHost(this);
    try {
      const width = 200;
      const height = 125;
      const [{ diffPixels }, a, b] = await Promise.all([
        import('./image-diff.js'),
        host.pixels(host.beforeSrc, width, height),
        host.pixels(host.afterSrc, width, height),
      ]);
      const result = diffPixels(a, b, width, height, {
        threshold: host.threshold,
        tolerance: host.tolerance,
        ignore: host.ignore,
      });
      const changes = classifyChanges(a, b, width, result.regions).map((c) => ({
        ...c,
        x: c.x / width,
        y: c.y / height,
        width: c.width / width,
        height: c.height / height,
        ...(c.from
          ? {
              from: {
                x: c.from.x / width,
                y: c.from.y / height,
                width: c.from.width / width,
                height: c.from.height / height,
              },
            }
          : {}),
      }));
      host.changes = changes;
      this.send('changes', { changes });
      return changes;
    } catch (error) {
      this.fail(error);
      return [];
    }
  }


  /** Word changes between `beforeText` and `afterText`. */
  textDiff(): WarTextChange[] {
    const host = getImageComparerHost(this);
    const out = textDiff(host.beforeText, host.afterText);
    host.textChanges = out;
    return out;
  }


  openLightbox(): void {
    const host = getImageComparerHost(this);
    if (host.open) return;
    host.opener = this.ownerDocument.activeElement;
    host.open = true;
    this.send('open', {});
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<HTMLElement>('[part="close"]')?.focus(),
    );
  }


  closeLightbox(): void {
    const host = getImageComparerHost(this);
    if (!host.open) return;
    host.open = false;
    this.send('close', {});
    const back = host.opener as HTMLElement | null;
    host.opener = null;
    back?.focus?.();
  }
}
