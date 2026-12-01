/** Which part of the query field has focus: a chip by index, or the text input. */
export type ChipFocus = number | 'input';

export interface ChipNavState {
  focus: ChipFocus;
  /** Number of chips. */
  count: number;
  /** Input only: the caret is collapsed at position 0. */
  caretAtStart?: boolean;
  /** Input only: the typed text is empty. */
  termEmpty?: boolean;
}

export interface ChipNavOptions {
  /** Mirrors the arrow keys. */
  rtl?: boolean;
  /** Backspace in an empty input removes the last chip. Default `false`. */
  backspaceRemovesLast?: boolean;
}

export type ChipNavResult =
  | { type: 'focus'; focus: ChipFocus }
  | { type: 'remove'; index: number; focus: ChipFocus };

/**
 * Where focus goes after the chip at `index` is removed from a list of `count` chips: the
 * previous chip, else the next one (now at index 0), else the input when none remain.
 */
export function focusAfterRemoval(index: number, count: number): ChipFocus {
  if (count - 1 <= 0) return 'input';
  return index > 0 ? index - 1 : 0;
}

/**
 * Keyboard map for the chip group. Returns what to do, or `null` when the key is not handled
 * (let it through to the input).
 *
 * - Input: "toward the start" arrow (ArrowLeft, ArrowRight in RTL) with the caret at 0 focuses
 *   the last chip. Backspace on an empty input removes the last chip when enabled.
 * - Chip: "toward the start" arrow focuses the previous chip (no wrap); "toward the end" arrow
 *   focuses the next chip or returns to the input. Backspace or Delete removes the chip.
 */
export function chipNavigate(
  state: ChipNavState,
  key: string,
  options: ChipNavOptions = {},
): ChipNavResult | null {
  const { focus, count } = state;
  const toStart = options.rtl ? 'ArrowRight' : 'ArrowLeft';
  const toEnd = options.rtl ? 'ArrowLeft' : 'ArrowRight';
  if (focus === 'input') {
    if (count === 0 || state.caretAtStart !== true) return null;
    if (key === toStart) return { type: 'focus', focus: count - 1 };
    if (
      key === 'Backspace' &&
      options.backspaceRemovesLast === true &&
      state.termEmpty === true
    ) {
      return { type: 'remove', index: count - 1, focus: 'input' };
    }
    return null;
  }
  if (!Number.isInteger(focus) || focus < 0 || focus >= count) return null;
  if (key === toStart) {
    return { type: 'focus', focus: focus > 0 ? focus - 1 : focus };
  }
  if (key === toEnd) {
    return { type: 'focus', focus: focus + 1 < count ? focus + 1 : 'input' };
  }
  if (key === 'Backspace' || key === 'Delete') {
    return { type: 'remove', index: focus, focus: focusAfterRemoval(focus, count) };
  }
  return null;
}