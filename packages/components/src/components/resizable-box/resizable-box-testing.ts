import type { WarResizableBox } from './war-resizable-box.js';

export interface WarResizableBoxDriver {
  getDimensions(): { width: number; height: number };
  /** Resizes by the given pixels as the keyboard would. */
  resizeBy(dx: number, dy: number): Promise<{ width: number; height: number }>;
  setDimensions(width: number, height: number): Promise<void>;
  /** Back to the size the box had when the driver was created. */
  reset(): Promise<void>;
}

/** A test driver for `war-resizable-box`: read and change the size without pointer simulation. */
export function createResizableBoxDriver(
  box: WarResizableBox,
): WarResizableBoxDriver {
  const start = { ...box.getSize() };
  const settle = async (): Promise<void> => {
    await box.updateComplete;
  };
  return {
    getDimensions: () => ({ ...box.getSize() }),
    async resizeBy(dx, dy) {
      const now = box.getSize();
      box.setSize(now.width + dx, now.height + dy);
      await settle();
      return { ...box.getSize() };
    },
    async setDimensions(width, height) {
      box.setSize(width, height);
      await settle();
    },
    async reset() {
      box.setSize(start.width, start.height);
      await settle();
    },
  };
}
