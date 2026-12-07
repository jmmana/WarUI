import type { WarToggleButton } from './war-toggle-button.js';

/** Value a member contributes to its group: `value`/`pressed-value`, else the label or text. */
export function toggleValue(button: WarToggleButton): string {
  return (
    button.pressedValue ??
    (button.label.trim() || (button.textContent ?? '').trim())
  );
}

export interface WarToggleGroupSummary {
  selectedValues: string[];
  selectedCount: number;
  totalCount: number;
  exclusive: boolean;
}

export type WarToggleGroupSource = 'user' | 'api' | 'programmatic';

export interface WarGroupChangeDetail {
  /** The single selected value (exclusive) or the first selected one; `undefined` when empty. */
  value: string | undefined;
  values: string[];
  pressedCount: number;
  totalCount: number;
  source: WarToggleGroupSource;
}

/** Values of the pressed buttons, in DOM order. */
export function getSelectedValues(
  buttons: readonly WarToggleButton[],
): string[] {
  return buttons.filter((b) => b.pressed).map(toggleValue);
}

export function buildToggleGroupSummary(
  buttons: readonly WarToggleButton[],
  exclusive = false,
): WarToggleGroupSummary {
  const selectedValues = getSelectedValues(buttons);
  return {
    selectedValues,
    selectedCount: selectedValues.length,
    totalCount: buttons.length,
    exclusive,
  };
}

/** Presses the button with this value and unpresses the others (exclusive selection). Unknown values clear. */
export function setGroupValue(
  buttons: readonly WarToggleButton[],
  value: string | undefined,
): void {
  const target = buttons.find((b) => toggleValue(b) === value);
  for (const b of buttons) if (b !== target) b.setPressed(false);
  target?.setPressed(true);
}

/** Presses exactly the buttons whose values are listed. */
export function setGroupValues(
  buttons: readonly WarToggleButton[],
  values: readonly string[],
): void {
  const wanted = new Set(values);
  for (const b of buttons) b.setPressed(wanted.has(toggleValue(b)));
}

export function setGroupDisabled(
  buttons: readonly WarToggleButton[],
  disabled: boolean,
): void {
  for (const b of buttons) b.disabled = disabled;
}

export function setGroupReadOnly(
  buttons: readonly WarToggleButton[],
  readOnly: boolean,
): void {
  for (const b of buttons) b.readOnly = readOnly;
}

/** Unpresses every button; returns false (and does nothing) when `allowEmpty` is false. */
export function clearGroupSelection(
  buttons: readonly WarToggleButton[],
  allowEmpty = true,
): boolean {
  if (!allowEmpty) return false;
  for (const b of buttons) b.setPressed(false);
  return true;
}
