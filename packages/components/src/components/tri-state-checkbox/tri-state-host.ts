import { LocalizeController } from '../../controllers/localize-controller.js';
import type { Source } from './tri-state-types.js';
import type { WarTriStateChangeDetail } from './tri-state-types.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarTriStateCheckbox } from './war-tri-state-checkbox.js';

/** Every private member the chain classes of the tri-state-checkbox share. */
export interface TriStateHostInternals {
  customMessage: string;
  readonly localize: LocalizeController;
  getValueFor: (state: "unchecked" | "indeterminate" | "checked") => string;
  formDisabled: boolean;
  controlled: "unchecked" | "indeterminate" | "checked" | undefined;
  active: "unchecked" | "indeterminate" | "checked";
  emitProgrammaticChange: (previous: "unchecked" | "indeterminate" | "checked") => void;
  changedByUser: boolean;
  contactRecorded: boolean;
  initialized: boolean;
  initialState: () => "unchecked" | "indeterminate" | "checked";
  applyState: (next: "unchecked" | "indeterminate" | "checked", source: Source) => void;
  applyStep: (direction: 1 | -1, source: Source) => void;
  interacting: boolean;
  showError: () => boolean;
  readonly internals: ElementInternals;
  formValue: () => string | null;
  getDetail: (state: "unchecked" | "indeterminate" | "checked", previousState: "unchecked" | "indeterminate" | "checked", source: Source) => WarTriStateChangeDetail;
  updateIndicator: (source?: string) => void;
  getStateText: (state: "unchecked" | "indeterminate" | "checked") => string;
  getAccessibleName: () => string;
  syncTestHooks: () => void;
}

/** The element with its private members visible to the base classes. */
export type TriStateHost = Pick<WarTriStateCheckbox, keyof WarTriStateCheckbox> & TriStateHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getTriStateHost(element: WarElement): TriStateHost {
  return element as unknown as TriStateHost;
}
