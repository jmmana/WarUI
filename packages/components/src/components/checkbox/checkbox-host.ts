import type { WarElement } from '../../base/war-element.js';
import type { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarCheckboxCause, WarCheckboxChangeDetail } from './checkbox-types.js';
import type { WarCheckbox } from './war-checkbox.js';

/** Every private member the chain classes of the checkbox share. */
export interface CheckboxHostInternals {
  formDisabled: boolean;
  setState: (checked: boolean, indeterminate: boolean, cause: WarCheckboxCause, requestInput?: boolean) => void;
  customValidityMessage: string;
  validationAttempted: boolean;
  validationError: string;
  groupConstraintError: boolean;
  internals: ElementInternals;
  readonly localize: LocalizeController;
  pendingGroupSnapshot: { member: WarCheckbox; checked: boolean; indeterminate: boolean; }[] | null;
  groupAnnouncement: string;
  runValidation: () => void;
  getGroupMembers: () => WarCheckbox[];
  isDisabled: () => boolean;
  detail: (checked: boolean, indeterminate: boolean, cause: WarCheckboxCause) => WarCheckboxChangeDetail;
  announcement: string;
  emitGroupChange: () => void;
  lastUserActivation: number;
  pointerMoved: boolean;
  pointerOrigin: { x: number; y: number; } | null;
  displayedErrorMessage: () => string;
  descriptionId: string;
  helperId: string;
  errorId: string;
  onPointerDown: (event: PointerEvent) => void;
  onPointerMove: (event: PointerEvent) => void;
  onContextMenu: (event: MouseEvent) => void;
  labelId: string;
  getEffectiveDirection: () => "ltr" | "rtl";
  onControlClick: (event: MouseEvent) => void;
  handleControlKeyDown: (event: KeyboardEvent) => void;
  onBlur: () => void;
  onLabelClick: (event: MouseEvent) => void;
  currentChecked: boolean;
  explicitChecked: boolean;
  currentIndeterminate: boolean;
  explicitIndeterminate: boolean;
  readonly onFormSubmit: (event: Event) => void;
  readonly onFormReset: () => void;
  initialized: boolean;
  currentFormValue: () => string | null;
  syncValidity: () => void;
  autoFocusAttempted: boolean;
}

/** The element with its private members visible to the base classes. */
export type CheckboxHost = Pick<WarCheckbox, keyof WarCheckbox> & CheckboxHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getCheckboxHost(element: WarElement): CheckboxHost {
  return element as unknown as CheckboxHost;
}
