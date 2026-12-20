import type { MultiSelectTagMove } from './ms-keys.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { getActiveOption, setActiveOption, moveActive } from './multi-select-focus.js';
import { nativeActive, getFocusedPart } from './multi-select-focus.js';
import { focus } from './multi-select-focus.js';
import { move } from './multi-select-selection.js';
import { focusTag } from './multi-select-focus.js';
import { onWindowBlur } from './multi-select-focus.js';
import { onFocusout } from './multi-select-focus.js';
import { MultiSelectBaseDiagnostics } from './multi-select-base-diagnostics.js';

export class MultiSelectBaseFocus extends MultiSelectBaseDiagnostics {
  /** Label of the highlighted option, or undefined (A20-F11). */
  getActiveOption(): string | undefined { return getActiveOption(getMultiSelectHost(this)); }

  /** Highlights the option holding a value (A20-F11). */
  setActiveOption(value: unknown): boolean { return setActiveOption(getMultiSelectHost(this), value); }

  /** Moves the highlight by step, skipping disabled options and wrapping when loop is on (A20-F11). */
  moveActive(step: number): number { return moveActive(getMultiSelectHost(this), step); }

  /** Whether the native select is shown (A23-F15). */
  get nativeActive(): boolean { return nativeActive(getMultiSelectHost(this)); }

  /** Part name that holds focus inside the field, or undefined (A25-F13). */
  getFocusedPart(): string | undefined { return getFocusedPart(getMultiSelectHost(this)); }

  override focus(options?: FocusOptions): void { focus(getMultiSelectHost(this), options); }

  private focusTag(move: MultiSelectTagMove): void { focusTag(getMultiSelectHost(this), move); }

  private readonly onWindowBlur = (): void => onWindowBlur(getMultiSelectHost(this));

  private readonly onFocusout = (event: FocusEvent): void => onFocusout(getMultiSelectHost(this), event);
}
