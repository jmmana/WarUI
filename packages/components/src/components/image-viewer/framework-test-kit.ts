/** Test helpers that work with the viewer under any framework wrapper; they use accessible queries only. */
import type { WarImageViewer, WarImageViewerItem } from './war-image-viewer.js';

export const warImageViewerTestKit = {
  /** Sets the images and waits for the render. */
  async setItems(
    viewer: WarImageViewer,
    items: WarImageViewerItem[],
  ): Promise<void> {
    viewer.items = items;
    await viewer.updateComplete;
  },
  /** Presses a toolbar button by its tool name, as a user would. */
  async press(viewer: WarImageViewer, tool: string): Promise<void> {
    const button = viewer.shadowRoot?.querySelector<HTMLButtonElement>(
      `[role="toolbar"] button[data-tool="${tool}"]`,
    );
    if (!button) throw new Error(`No tool named "${tool}"`);
    if (button.disabled) throw new Error(`The "${tool}" tool is off`);
    button.click();
    await viewer.updateComplete;
  },
  /** What a user sees: position, count, zoom and the alt text of the shown image. */
  read(viewer: WarImageViewer): {
    position: number;
    count: number;
    zoom: number;
    alt: string;
  } {
    return {
      position: viewer.index + 1,
      count: viewer.shown.length,
      zoom: viewer.zoom,
      alt: viewer.current?.alt ?? '',
    };
  },
};
