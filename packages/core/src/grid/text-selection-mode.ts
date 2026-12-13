export interface TextSelectionOptions {
  /** Modifier that hands the drag back to grid selection while held. */
  readonly modifier?: 'alt' | 'shift' | 'ctrl' | 'meta';
  readonly enabled?: boolean;
}

export interface PointerIntent {
  readonly modifiers?: readonly string[];
  /** The target is an input or a link, which keep their own behaviour. */
  readonly interactiveTarget?: boolean;
  readonly editing?: boolean;
}

export interface TextSelectionMode {
  readonly active: () => boolean;
  /** Enters native text selection. Existing grid ranges are not touched. */
  enter(): void;
  /** Leaves text selection and restores grid pointer selection. */
  exitTextSelection(): void;
  /** Who owns a drag that starts on a cell. */
  dragOwner(intent: PointerIntent): 'browser' | 'grid';
}

export function createTextSelectionMode(
  options: TextSelectionOptions = {},
): TextSelectionMode {
  let active = options.enabled ?? false;
  return {
    active: () => active,
    enter() {
      active = true;
    },
    exitTextSelection() {
      active = false;
    },
    dragOwner(intent) {
      if (!active || intent.editing || intent.interactiveTarget) return 'grid';
      if (options.modifier && intent.modifiers?.includes(options.modifier))
        return 'grid';
      return 'browser';
    },
  };
}
