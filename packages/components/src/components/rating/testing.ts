import { normalizeValue, normalizeMax, stepOf } from './rating-normalize.js';
import type { WarRating } from './war-rating.js';

/** Test driver for a `<war-rating>`; reads `data-war-*`, writes through the keyboard. */
export interface WarRatingDriver {
  /**
   * Selects a rating with real keyboard input (ArrowUp / ArrowDown), so the
   * component's own rules apply. The value is snapped like the component does:
   * `3.5` becomes `3.5` with `allow-half` and `4` without. Does nothing and
   * resolves `false` when the rating is readonly or disabled.
   */
  select(value: number): Promise<boolean>;
  /** The current rating, read from `data-war-value`. */
  getValue(): number;
  /** Clears the rating back to `0`. Does nothing when readonly or disabled. */
  clear(): Promise<boolean>;
  isReadonly(): boolean;
  isDisabled(): boolean;
}

/** Wraps a `<war-rating>` element in a driver that avoids internal selectors. */
export function createRatingDriver(rating: WarRating): WarRatingDriver {
  const flag = (name: string) => rating.getAttribute(name) === 'true';
  const locked = () => flag('data-war-readonly') || flag('data-war-disabled');
  const press = async (key: string) => {
    const slider = rating.shadowRoot?.querySelector('[role="slider"]');
    slider?.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
    await rating.updateComplete;
  };
  const read = () => Number(rating.getAttribute('data-war-value') ?? 0);
  return {
    async select(value) {
      await rating.updateComplete;
      if (locked()) return false;
      const target = normalizeValue(
        value,
        normalizeMax(rating.max),
        rating.allowHalf,
      );
      const step = stepOf(rating.allowHalf);
      const guard = Math.ceil(normalizeMax(rating.max) / step) + 2;
      for (let i = 0; i < guard && read() !== target; i++)
        await press(read() < target ? 'ArrowUp' : 'ArrowDown');
      return read() === target;
    },
    getValue: read,
    async clear() {
      await rating.updateComplete;
      if (locked()) return false;
      rating.clear();
      await rating.updateComplete;
      return true;
    },
    isReadonly: () => flag('data-war-readonly'),
    isDisabled: () => flag('data-war-disabled'),
  };
}
