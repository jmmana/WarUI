import { type WarImageMetadata, pickMetadata, type WarSlideLayout, slidesHtml, pixelText } from './image-tools.js';
import { loadFeature } from '../../base/features.js';
import 'lit';
import { getImageViewerHost } from './image-viewer-host.js';
import { ImageViewerBaseActions } from './image-viewer-base-actions.js';

type MetadataFeature = typeof import('./features/metadata.js');

/** Metadata, duplicate search, slide export and pixel inspection of the image viewer. */
export abstract class ImageViewerBaseMetadata extends ImageViewerBaseActions {
  /** Reads what the file says about itself, locally. Camera, time and location come from EXIF. */
  async readMetadata(src = this.current?.src): Promise<WarImageMetadata> {
    return (await loadFeature<MetadataFeature>(this, 'metadata'))!.loadImageMetadata(this as never, src);
  }


  /** Loads the metadata of the current image into the info panel. @exception default-path */
  private async loadMetadata(): Promise<void> {
    const host = getImageViewerHost(this);
    const src = this.current?.src;
    if (!src || !host.metadataFields) return;
    host.metadataFor = src;
    const meta = await this.readMetadata(src);
    if (host.metadataFor !== src) return;
    host.metadata = pickMetadata(
      meta,
      host.metadataFields.split(/[\s,]+/).filter(Boolean),
      host.hidePrivate,
    );
  }


  /**
   * Finds exact and near duplicates among the images, locally. `threshold` is
   * the share of equal hash bits (0 to 1). Images are read in steps of `step`
   * so the page stays responsive; `war-progress` reports each step.
   */
  async findDuplicates(
    options: { threshold?: number; step?: number } = {},
  ): Promise<string[][]> {
    return (await loadFeature<MetadataFeature>(this, 'metadata'))!.computeDuplicates(this as never, options);
  }


  /** A presentation-ready page of the shown images and their captions, built locally. @exception sync-public-contract */
  exportSlides(layout: WarSlideLayout = 'one-per-page'): string {
    const html = slidesHtml(
      this.shown.map((item) => ({
        ...item,
        src: new URL(item.src, this.ownerDocument.baseURI).href,
      })),
      layout,
      this.label || 'Slides',
    );
    this.send('export', { layout, count: this.shown.length });
    return html;
  }


  /**
   * Straightens and crops the shown image into a new picture. The original
   * is not touched; the result is a PNG made in the browser.
   */
  async editImage(
    options: { ratio?: string | number; angle?: number } = {},
  ): Promise<{
    blob: Blob;
    url: string;
    width: number;
    height: number;
  } | null> {
    return (await loadFeature<MetadataFeature>(this, 'metadata'))!.createEditedImage(this as never, options);
  }


  /** Colour of the pixel at image coordinates, or null when the browser blocks reading it. @exception sync-public-contract */
  readPixel(
    x: number,
    y: number,
  ): { x: number; y: number; hex: string; css: string } | null {
    const image =
      this.renderRoot.querySelector<HTMLImageElement>('.picture > img');
    if (!image?.naturalWidth) return null;
    const canvas = this.ownerDocument.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return null;
    try {
      context.drawImage(image, Math.floor(x), Math.floor(y), 1, 1, 0, 0, 1, 1);
      return {
        x: Math.floor(x),
        y: Math.floor(y),
        ...pixelText(context.getImageData(0, 0, 1, 1).data),
      };
    } catch {
      return null;
    }
  }
}
