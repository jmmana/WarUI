import { getImageViewerHost } from './image-viewer-host.js';
import { ImageViewerBaseMetadata } from './image-viewer-base-metadata.js';

/** Diagnostics, state snapshot and default keys of the image viewer. */
export abstract class ImageViewerBaseDiagnostics extends ImageViewerBaseMetadata {
  /** Local timings and warnings. Nothing is sent anywhere. @exception sync-public-contract */
  diagnostics(): {
    renders: number;
    lastRenderMs: number;
    withinBudget: boolean;
    images: number;
    broken: number;
    warnings: string[];
  } {
    const host = getImageViewerHost(this);
    const warnings: string[] = [];
    const broken = Object.keys(host.broken).filter(
      (k) => host.broken[k],
    ).length;
    if (broken) warnings.push(`${broken} image(s) failed to load`);
    if (!this.getDiagnostics().withinBudget)
      warnings.push('The last render was over budget');
    return {
      ...this.getDiagnostics(),
      images: host.items.length,
      broken,
      warnings,
    };
  }


  /** Stays in the core because the public API reads getState synchronously. @exception sync-public-contract */
  getState() {
    const host = getImageViewerHost(this);
    return {
      index: host.index,
      count: this.shown.length,
      ...this.getView(),
      playing: host.playing,
      selected: this.selection.length,
    };
  }


  /** Stays in the core because the public API reads asText synchronously. @exception sync-public-contract */
  override asText(): string[] {
    const list = this.shown;
    return list.map((item, i) =>
      this.text('viewerPosition', {
        index: i + 1,
        count: list.length,
        name: [item.alt, item.caption].filter(Boolean).join(', '),
      }),
    );
  }


  /** Stays in the core because the public API reads defaultKeys synchronously. @exception sync-public-contract */
  protected override get defaultKeys(): Record<string, string> {
    return {
      'Arrow keys': this.text('viewerKeyMove'),
      '+ -': this.text('viewerKeyZoom'),
      '0': this.text('viewerKeyReset'),
      r: this.text('viewerKeyRotate'),
    };
  }
}
