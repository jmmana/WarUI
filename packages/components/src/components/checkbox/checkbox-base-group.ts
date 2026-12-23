import type * as Group from './features/group.js';
import type { WarCheckbox } from './war-checkbox.js';
import { CheckboxBaseState } from './checkbox-base-state.js';
import type { WarCheckboxSelectionSummary, WarCheckboxGroupChangeDetail, WarCheckboxCause, WarCheckboxChangeDetail } from './checkbox-types.js';
import { getCheckboxHost } from './checkbox-host.js';
import { CheckboxBaseValidation } from './checkbox-base-validation.js';

/** Group selection, design tokens and summaries of the checkbox. */
export abstract class CheckboxBaseGroup extends CheckboxBaseValidation {
  /** @exception sync-public-contract: a getter must answer at once. */
  get selectedCount(): number {
    return this.getGroupMembers().filter((member) => member.checked).length;
  }

  /** @exception sync-public-contract: returns the formatted count to the caller. */
  getFormattedSelectionCount(count = this.selectedCount): string {
    const host = getCheckboxHost(this);
    return new Intl.NumberFormat(host.localize.locale).format(count);
  }

  /** @exception sync-public-contract: returns the tokens to the caller. */
  getDesignTokens(): Record<string, string> {
    const styles = getComputedStyle(this);
    const names = [
      '--war-checkbox-accent',
      '--war-checkbox-on-accent',
      '--war-checkbox-gap',
      '--war-checkbox-motion',
      '--war-checkbox-hit-target',
      '--war-checkbox-brand-primary',
      '--war-checkbox-brand-success',
      '--war-checkbox-brand-warning',
      '--war-checkbox-brand-danger',
      '--war-checkbox-brand-neutral',
    ];
    return Object.fromEntries(
      names.map((name) => [name, styles.getPropertyValue(name).trim()]),
    );
  }

  /** @exception sync-public-contract: a getter must answer at once; emitGroupChange() reads it. */
  get selectionSummary(): WarCheckboxSelectionSummary {
    const members = this.getGroupMembers();
    if (!members.length) return 'none';
    const selected = members.filter((member) => member.checked).length;
    const mixed = members.some((member) => member.indeterminate);
    if (!selected && !mixed) return 'none';
    if (selected === members.length && !mixed) return 'all';
    return 'partial';
  }

  /** @exception sync-public-contract: returns the count to the caller. */
  getGroupCount(): number {
    return this.getGroupMembers().length;
  }

  /** @exception sync-public-contract: returns the values to the caller. */
  getGroupSelectedValues(): string[] {
    return this.getGroupMembers()
      .filter((member) => member.checked)
      .map((member) => member.value);
  }

  /** @exception sync-public-contract: callers read each member `checked` right after the call. */
  selectGroup(checked: boolean, visibleOnly = false): void {
    const members = this.getGroupMembers().filter(
      (member) => !visibleOnly || (member.groupVisible && !member.hidden),
    );
    const done = this.feature<typeof Group>('group')?.begin(
      this as unknown as WarCheckbox,
      members,
      checked,
    );
    for (const member of members)
      getCheckboxHost(member).setState(checked, false, 'programmatic');
    done?.();
  }

  /** @exception sync-public-contract: callers read each member `checked` right after the call. */
  clearGroup(): void {
    this.selectGroup(false);
  }

  /** @exception sync-public-contract: callers read each member `checked` right after the call. */
  resetGroup(): void {
    for (const member of this.getGroupMembers()) member.reset();
  }

  /** @exception sync-public-contract: a rollback() on the next line must already see the confirmed state. */
  confirmSelection(): void {
    const host = getCheckboxHost(this);
    host.pendingGroupSnapshot = null;
  }

  rollback(): void {
    this.feature<typeof Group>('group')?.rollback(this as unknown as WarCheckbox);
  }

  /** Returns the checkboxes that share this one's name in the same root, or only this one when it has no name. @exception default-path */
  private getGroupMembers(): WarCheckbox[] {
    const host = getCheckboxHost(this);
    if (!host.name) return [this as unknown as WarCheckbox];
    const root = this.getRootNode() as ParentNode;
    if (!root.querySelectorAll) return [this as unknown as WarCheckbox];
    return Array.from(root.querySelectorAll('war-checkbox')).filter(
      (element): element is WarCheckbox =>
        element instanceof CheckboxBaseState &&
        getCheckboxHost(element).name === host.name &&
        getCheckboxHost(element).internals?.form === host.internals?.form,
    );
  }

  /** @exception sync-public-contract: run inside setState() (check(), toggle(), selectGroup()), which fires war-checkbox-group-change before returning. */
  private emitGroupChange(): void {
    const host = getCheckboxHost(this);
    const members = this.getGroupMembers();
    const selectedCount = members.filter((member) => member.checked).length;
    host.groupAnnouncement = host.localize.message('checkboxGroupSelected', {
      count: selectedCount,
    });
    this.emit('checkbox-group-change', {
      name: host.name,
      checkedValues: members
        .filter((member) => member.checked)
        .map((member) => member.value),
      selectedCount,
      selectionSummary: this.selectionSummary,
    } satisfies WarCheckboxGroupChangeDetail);
  }

  /** Returns whether the checkbox is disabled by itself, the form, loading or its group. @exception default-path */
  private isDisabled(): boolean {
    const host = getCheckboxHost(this);
    const groupIsDisabled = this.getGroupMembers().some(
      (member) => member.groupDisabled,
    );
    return (
      host.disabled ||
      host.formDisabled ||
      host.loading ||
      host.groupDisabledOverride === 'disabled' ||
      (groupIsDisabled && host.groupDisabledOverride !== 'enabled')
    );
  }

  /** Returns the value to submit, or null when the checkbox is disabled or unchecked. @exception default-path */
  private currentFormValue(): string | null {
    const host = getCheckboxHost(this);
    return !this.isDisabled() && host.checked ? host.value : null;
  }

  /** @exception sync-public-contract: builds the war-input/war-change detail inside setState(), called by check(), toggle() and reset(). */
  private detail(
    checked: boolean,
    indeterminate: boolean,
    cause: WarCheckboxCause,
  ): WarCheckboxChangeDetail {
    const host = getCheckboxHost(this);
    return {
      checked,
      indeterminate,
      value: host.value,
      previousChecked: host.checked,
      previousIndeterminate: host.indeterminate,
      cause,
    };
  }
}
