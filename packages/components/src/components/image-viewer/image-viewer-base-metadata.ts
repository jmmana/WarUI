import { type WarImageMetadata, sniffFormat, readExif, pickMetadata, averageHash, groupSimilar, type WarSlideLayout, slidesHtml, cropRect, pixelText } from './image-tools.js';
import 'lit';
import { getImageViewerHost } from './image-viewer-host.js';
import { ImageViewerBaseActions } from './image-viewer-base-actions.js';

/** Metadata, duplicate search, slide export and pixel inspection of the image viewer. */
export abstract class ImageViewerBaseMetadata extends ImageViewerBaseActions {
  /** Reads what the file says about itself, locally. Camera, time and location come from EXIF. */
  async readMetadata(src = this.current?.src): Promise<WarImageMetadata> {
    if (!src) return {};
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
      // Some sources cannot be read as data; the picture itself still gives its size.
    }
    const size = await this.measure(src);
    if (size) {
      meta.width = size.width;
      meta.height = size.height;
    }
    return meta;
  }


  private measure(
    src: string,
  ): Promise<{ width: number; height: number } | null> {
    const Img = this.ownerDocument.defaultView?.Image;
    if (!Img) return Promise.resolve(null);
    return new Promise((resolve) => {
      const image = new Img();
      image.onload = () =>
        resolve({ width: image.naturalWidth, height: image.naturalHeight });
      image.onerror = () => resolve(null);
      image.src = src;
    });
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


  private async pixels(
    src: string,
    size = 8,
  ): Promise<Uint8ClampedArray | null> {
    const doc = this.ownerDocument;
    const image = doc.createElement('img');
    image.crossOrigin = 'anonymous';
    const loaded = new Promise<boolean>((resolve) => {
      image.onload = () => resolve(true);
      image.onerror = () => resolve(false);
    });
    image.src = src;
    if (!(await loaded)) return null;
    const canvas = doc.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return null;
    context.drawImage(image, 0, 0, size, size);
    try {
      return context.getImageData(0, 0, size, size).data;
    } catch {
      return null;
    }
  }


  /**
   * Finds exact and near duplicates among the images, locally. `threshold` is
   * the share of equal hash bits (0 to 1). Images are read in steps of `step`
   * so the page stays responsive; `war-progress` reports each step.
   */
  async findDuplicates(
    options: { threshold?: number; step?: number } = {},
  ): Promise<string[][]> {
    const host = getImageViewerHost(this);
    const { threshold = 0.95, step = 4 } = options;
    const list = this.shown;
    const hashes: string[] = [];
    const known: number[] = [];
    for (let i = 0; i < list.length; i++) {
      const data = await this.pixels(list[i]!.src);
      if (data) {
        hashes.push(averageHash(data));
        known.push(i);
      }
      if ((i + 1) % step === 0 || i === list.length - 1) {
        this.send('progress', { done: i + 1, total: list.length });
        this.speak(
          this.text('viewerProgress', { done: i + 1, total: list.length }),
          'minimal',
        );
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }
    const groups = groupSimilar(hashes, threshold).map((g) =>
      g.map((at) => list[known[at]!]!.src),
    );
    host.duplicateGroups = groups;
    this.send('duplicates', { groups });
    return groups;
  }


  /** A presentation-ready page of the shown images and their captions, built locally. */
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
    const host = getImageViewerHost(this);
    const src = this.current?.src;
    if (!src || host.permissions?.edit === false) return null;
    const doc = this.ownerDocument;
    const image = doc.createElement('img');
    image.crossOrigin = 'anonymous';
    const loaded = new Promise<boolean>((resolve) => {
      image.onload = () => resolve(true);
      image.onerror = () => resolve(false);
    });
    image.src = src;
    if (!(await loaded)) return null;
    const angle = ((options.angle ?? host.straighten) * Math.PI) / 180;
    const crop = cropRect(
      image.naturalWidth,
      image.naturalHeight,
      options.ratio ?? host.cropRatio,
    );
    const canvas = doc.createElement('canvas');
    canvas.width = crop.width;
    canvas.height = crop.height;
    const context = canvas.getContext('2d');
    if (!context) return null;
    context.translate(crop.width / 2, crop.height / 2);
    context.rotate(angle);
    context.drawImage(
      image,
      -(crop.x + crop.width / 2),
      -(crop.y + crop.height / 2),
    );
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png'),
    );
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    if (host.edited) URL.revokeObjectURL(host.edited.url);
    host.edited = { url, width: crop.width, height: crop.height };
    this.send('edit', { src, width: crop.width, height: crop.height, url });
    return { blob, url, width: crop.width, height: crop.height };
  }


  /** Colour of the pixel at image coordinates, or null when the browser blocks reading it. */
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


  private inspect(event: PointerEvent): void {
    const host = getImageViewerHost(this);
    if (!host.inspector) return;
    const image =
      this.renderRoot.querySelector<HTMLImageElement>('.picture > img');
    if (!image?.naturalWidth) return;
    const box = image.getBoundingClientRect();
    const scale = Math.min(
      box.width / image.naturalWidth,
      box.height / image.naturalHeight,
    );
    const shownW = image.naturalWidth * scale;
    const shownH = image.naturalHeight * scale;
    const x = (event.clientX - box.left - (box.width - shownW) / 2) / scale;
    const y = (event.clientY - box.top - (box.height - shownH) / 2) / scale;
    if (x < 0 || y < 0 || x >= image.naturalWidth || y >= image.naturalHeight) {
      host.pixel = null;
      return;
    }
    host.pixel = this.readPixel(x, y) ?? {
      x: Math.floor(x),
      y: Math.floor(y),
      hex: '',
      css: '',
    };
  }
}
