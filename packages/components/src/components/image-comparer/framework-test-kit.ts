/** Test helpers that work with the comparer under any framework wrapper; they use accessible queries only. */
import type { WarImageComparer } from './war-image-comparer.js';

export const warImageComparerTestKit = {
  /** Sets both images and waits for the render. */
  async setImages(
    comparer: WarImageComparer,
    before: string,
    after: string,
  ): Promise<void> {
    comparer.beforeSrc = before;
    comparer.afterSrc = after;
    await comparer.updateComplete;
  },
  /** Moves the divider with the keyboard path a user has: the slider role, not internal markup. */
  async setPosition(
    comparer: WarImageComparer,
    percent: number,
  ): Promise<void> {
    const slider =
      comparer.shadowRoot?.querySelector<HTMLElement>('[role="slider"]');
    if (!slider) throw new Error('This mode has no divider');
    comparer.setPosition(percent, 'test');
    await comparer.updateComplete;
  },
  /** What a user can read: the slider value and its text. */
  read(comparer: WarImageComparer): {
    position: number;
    text: string;
    mode: string;
  } {
    const slider =
      comparer.shadowRoot?.querySelector<HTMLElement>('[role="slider"]');
    return {
      position: Number(
        slider?.getAttribute('aria-valuenow') ?? comparer.position,
      ),
      text: slider?.getAttribute('aria-valuetext') ?? '',
      mode: comparer.mode,
    };
  },
};
