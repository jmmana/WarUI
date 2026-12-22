import type { WarToggleSource, WarToggleHistoryEntry } from './toggle-button-types.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarToggleButton } from './war-toggle-button.js';

/** Private members of WarToggleButton that the split behavior classes reach through the host view. */
export interface ToggleButtonInternals {
  readonly localizer: LocalizeController;
  pressedState: boolean;
  writing: boolean;
  controlled: boolean;
  valueFor: (pressed: boolean) => string;
  isDirty: boolean;
  isTouched: boolean;
  readonly internals: ElementInternals | undefined;
  disabledByForm: boolean;
  commit: (next: boolean, source: WarToggleSource) => void;
  guarded: (next: boolean) => boolean;
  interacted: boolean;
  syncFlags: () => void;
  history: WarToggleHistoryEntry[];
  refocus: boolean;
  initialized: boolean;
  write: (next: boolean) => void;
  syncForm: () => void;
  emitStateAnnouncement: () => void;
  warnUnlabelled: () => void;
  slotText: string;
  announced: boolean | undefined;
  liveText: string;
  warned: boolean;
  pointerType: string | undefined;
  keyActivation: boolean;
  hardDisabled: boolean;
  record: (previous: boolean, source: WarToggleSource) => void;
  readonly handleClick: (event: MouseEvent) => void;
  readonly handleKeydown: (event: KeyboardEvent) => void;
  readonly handlePointerDown: (event: PointerEvent) => void;
  readonly handleBlur: () => void;
  readonly onSlot: (event: Event) => void;
}

/** The public surface of WarToggleButton plus its private members. */
export type ToggleButtonHost = Pick<WarToggleButton, keyof WarToggleButton> & ToggleButtonInternals;

/** Returns the host view of an element, exposing the private members to the split classes. */
export function getToggleButtonHost(element: unknown): ToggleButtonHost {
  return element as ToggleButtonHost;
}
