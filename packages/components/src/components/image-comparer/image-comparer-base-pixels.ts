import { loadFeature } from '../../base/features.js';
import type * as Tools from './features/tools.js';
import type { WarImageAlignment } from './compare-tools.js';
import { getImageComparerHost } from './image-comparer-host.js';
import { ImageComparerBaseView } from './image-comparer-base-view.js';

/** Pixel reading and automatic alignment (in the tools feature) of the image comparer. */
export abstract class ImageComparerBasePixels extends ImageComparerBaseView {
  private async loadPixels(src: string, width: number, height: number) {
    const tools = await loadFeature<typeof Tools>(this, 'tools');
    return tools!.loadPixelData(getImageComparerHost(this), src, width, height);
  }

  /**
   * Works out how to move and scale the second image over the first, applies
   * it, and reports a confidence from 0 to 1. Everything runs on this device.
   * Use `undoAlign()` to go back, or change `offsetX`, `offsetY` and `scale`.
   */
  async autoAlign(): Promise<WarImageAlignment | null> {
    const tools = await loadFeature<typeof Tools>(this, 'tools');
    return tools!.computeAlignment(getImageComparerHost(this));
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
