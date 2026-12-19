import { greyOf, type WarImageAlignment, alignGrey } from './compare-tools.js';
import { getImageComparerHost } from './image-comparer-host.js';
import { ImageComparerBaseView } from './image-comparer-base-view.js';

/** Pixel reading and automatic alignment of the image comparer. */
export abstract class ImageComparerBasePixels extends ImageComparerBaseView {
  private async pixels(src: string, width: number, height: number) {
    const view = this.ownerDocument.defaultView!;
    const image = new view.Image();
    image.crossOrigin = 'anonymous';
    image.src = src;
    await image.decode();
    const canvas = this.ownerDocument.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    context.drawImage(image, 0, 0, width, height);
    return context.getImageData(0, 0, width, height).data;
  }


  /** Both images as grey pixels on the same small grid. */
  private async greyPair(width = 64, height = 40) {
    const host = getImageComparerHost(this);
    const [a, b] = await Promise.all([
      this.pixels(host.beforeSrc, width, height),
      this.pixels(host.afterSrc, width, height),
    ]);
    return { a: greyOf(a), b: greyOf(b), width, height, rgbaA: a, rgbaB: b };
  }


  /**
   * Works out how to move and scale the second image over the first, applies
   * it, and reports a confidence from 0 to 1. Everything runs on this device.
   * Use `undoAlign()` to go back, or change `offsetX`, `offsetY` and `scale`.
   */
  async autoAlign(): Promise<WarImageAlignment | null> {
    const host = getImageComparerHost(this);
    try {
      const { a, b, width, height } = await this.greyPair();
      const found = alignGrey(a, b, width, height);
      const stage = this.renderRoot.querySelector<HTMLElement>('.stage');
      const w = stage?.clientWidth || this.hostWidth || 600;
      const h = stage?.clientHeight || 375;
      host.alignment = {
        ...found,
        before: { x: host.offsetX, y: host.offsetY, scale: host.scale },
      };
      host.offsetX = found.dx * w;
      host.offsetY = found.dy * h;
      host.scale = found.scale;
      this.speak(
        this.text('comparerAligned', {
          confidence: Math.round(found.confidence * 100),
        }),
        'minimal',
      );
      this.send('align', found);
      return found;
    } catch (error) {
      this.fail(error);
      return null;
    }
  }


  undoAlign(): void {
    const host = getImageComparerHost(this);
    if (!host.alignment) return;
    const { before } = host.alignment;
    host.offsetX = before.x;
    host.offsetY = before.y;
    host.scale = before.scale;
    host.alignment = null;
  }
}
