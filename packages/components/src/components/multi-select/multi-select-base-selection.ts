import { BulkSelection } from '@warlockcode/warui-core/listbox/bulk-selection';
import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { getMultiSelectHost } from './multi-select-host.js';
import { selectedValues, show, hide, select, deselect, clear, invert, canonicalValue, normalizeAll } from './multi-select-selection.js';
import { bulkSelectAll, selectionSummary } from './multi-select-selection.js';
import { exportSelection, apply, cancel, moveValue, orderedValue, isSelected } from './multi-select-selection.js';
import { setValueSilently, batch } from './multi-select-selection.js';
import { setValue } from './multi-select-selection.js';
import { siblingValues } from './multi-select-selection.js';
import { isLockedValue } from './multi-select-selection.js';
import { bulk, onBulk, toggle, move } from './multi-select-selection.js';
import { MultiSelectBaseSearch } from './multi-select-base-search.js';

export class MultiSelectBaseSelection extends MultiSelectBaseSearch {
  /** The selected values. */
  get selectedValues(): readonly unknown[] { return selectedValues(getMultiSelectHost(this)); }

  show(): void { show(getMultiSelectHost(this)); }

  hide(): void { hide(getMultiSelectHost(this)); }

  /** Adds a value by code. Returns whether the selection changed. */
  select(value: unknown): boolean { return select(getMultiSelectHost(this), value); }

  deselect(value: unknown): boolean { return deselect(getMultiSelectHost(this), value); }

  clear(): boolean { return clear(getMultiSelectHost(this)); }

  /** Selects every visible option that is not selected, or the other way round. */
  invert(): boolean { return invert(getMultiSelectHost(this)); }

  /** First earlier value equal to v under isOptionEqual, so equal values share one key. */
  private canonicalValue(v: unknown): unknown { return canonicalValue(getMultiSelectHost(this), v); }

  private normalizeAll(items: readonly unknown[]): readonly unknown[] { return normalizeAll(getMultiSelectHost(this), items); }

  /** Selects every enabled option in one batched change (F25). */
  bulkSelectAll(scope: 'all' | 'visible' = 'all'): boolean { return bulkSelectAll(getMultiSelectHost(this), scope); }

  /** Toolbar count text, plural and number aware (F24). */
  get selectionSummary(): string { return selectionSummary(getMultiSelectHost(this)); }

  /** Saves the selection (and an optional descriptor) as text (F26). */
  exportSelection(descriptor?: Record<string, unknown>): string { return exportSelection(getMultiSelectHost(this), descriptor); }

  /** Commits a deferred draft and closes the panel. */
  apply(): void { apply(getMultiSelectHost(this)); }

  /** Discards a deferred draft and closes the panel. */
  cancel(): void { cancel(getMultiSelectHost(this)); }

  /** Moves a chip from one position to another. */
  moveValue(from: number, to: number): boolean { return moveValue(getMultiSelectHost(this), from, to); }

  /** Selected values in option order instead of insertion order (A11-F08). */
  orderedValue(): readonly unknown[] { return orderedValue(getMultiSelectHost(this)); }

  /** Constant-time check of whether a value is selected (A11-F08). */
  isSelected(value: unknown): boolean { return isSelected(getMultiSelectHost(this), value); }

  /** Sets the value without emitting change (A19-F21). */
  setValueSilently(values: readonly unknown[]): void { setValueSilently(getMultiSelectHost(this), values); }

  /** Runs several edits and emits one change with batched=true and the operations (A19-F22). */
  batch(run: () => void): void { batch(getMultiSelectHost(this), run); }

  /** Sets the value, optionally without emitting change (A20-F14). */
  setValue(values: readonly unknown[], options: { silent?: boolean } = {},): void { setValue(getMultiSelectHost(this), values, options); }

  private siblingValues(): Record<string, unknown> { return siblingValues(getMultiSelectHost(this)); }

  private isLockedValue(value: unknown): boolean { return isLockedValue(getMultiSelectHost(this), value); }

  private bulk(): BulkSelection<unknown> { return bulk(getMultiSelectHost(this)); }

  private readonly onBulk = (): void => onBulk(getMultiSelectHost(this));

  private toggle(option: OptionItem<unknown>): void { toggle(getMultiSelectHost(this), option); }

  private move(direction: 1 | -1): void { move(getMultiSelectHost(this), direction); }
}
