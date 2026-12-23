import { loadFeature } from '../../base/features.js';
import type * as Tools from './features/tools.js';
import type { WarImageMetadata } from './image-tools.js';
import type { WarImageChange } from './compare-tools.js';
import { computeTextDiff, type WarTextChange } from './text-diff.js';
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
    const tools = await loadFeature<typeof Tools>(this, 'tools');
    return tools!.loadMetadata(getImageComparerHost(this), side);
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
    const tools = await loadFeature<typeof Tools>(this, 'tools');
    return tools!.computeHistogram(getImageComparerHost(this), side, bins);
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
    const tools = await loadFeature<typeof Tools>(this, 'tools');
    return tools!.loadColorSample(getImageComparerHost(this), x, y);
  }

  /**
   * Finds added, removed and moved parts by comparing the two images on this
   * device. Boxes are drawn on the picture; `textDiff()` covers text given by the host.
   */
  async detectChanges(): Promise<WarImageChange[]> {
    const tools = await loadFeature<typeof Tools>(this, 'tools');
    return tools!.computeChanges(getImageComparerHost(this));
  }

  /** Word changes between `beforeText` and `afterText`. */
  textDiff(): WarTextChange[] {
    const host = getImageComparerHost(this);
    const out = computeTextDiff(host.beforeText, host.afterText);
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
