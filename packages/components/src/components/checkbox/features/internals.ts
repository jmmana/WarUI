import type { LocalizeController } from '../../../controllers/localize-controller.js';
import type { WarCheckbox, WarCheckboxCause } from '../war-checkbox.js';

/**
 * Members of WarCheckbox that stay private to applications but are shared with
 * its feature modules. Features cast the host: `host as unknown as CheckboxInternals`.
 */
export interface CheckboxInternals {
  checked: boolean;
  indeterminate: boolean;
  invalid: boolean;
  error: string;
  id: string;
  name: string;
  value: string;
  label: string;
  parentId: string;
  childIds: string;
  mirrorId: string;
  exclusive: boolean;
  minSelected: number;
  maxSelected: number;
  optimistic: boolean;
  performanceMetrics: boolean;
  announceChanges: boolean;
  persist: boolean;
  storageKey: string;
  cycleOrder: string;
  showValid: boolean;
  validMessage: string;
  validationAttempted: boolean;
  validationSummary: HTMLElement | undefined;
  currentChecked: boolean;
  currentIndeterminate: boolean;
  announcement: string;
  groupAnnouncement: string;
  groupConstraintError: boolean;
  pendingGroupSnapshot: Array<{
    member: CheckboxInternals;
    checked: boolean;
    indeterminate: boolean;
  }> | null;
  readonly selectedCount: number;
  readonly selectionSummary: string;
  readonly labelId: string;
  readonly localize: LocalizeController;
  emit<T>(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
  requestUpdate(): void;
  focus(): void;
  getRootNode(): Node;
  getGroupMembers(): CheckboxInternals[];
  setState(
    checked: boolean,
    indeterminate: boolean,
    cause: WarCheckboxCause,
    requestInput?: boolean,
  ): void;
  detail(
    checked: boolean,
    indeterminate: boolean,
    cause: WarCheckboxCause,
  ): unknown;
  emitGroupChange(): void;
  displayedErrorMessage(): string;
  computeValidity(): { valid: boolean };
}

export type CheckboxHost = WarCheckbox;
