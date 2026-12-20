import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarPasswordInputRule } from './strength.js';
import type { WarPasswordInputEstimate } from './strength.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarPasswordInput } from './war-password-input.js';

/** Every private member the chain classes of the password-input share. */
export interface PasswordInputHostInternals {
  formDisabled: boolean;
  waiting: number;
  readonly localize: LocalizeController;
  check: "idle" | "checking" | "ok" | "found" | "failed";
  text: (key: string, values?: Record<string, string | number>) => string;
  blocked: boolean;
  confirmValue: string;
  notice: string;
  resetPreview: () => void;
  setVisibility: (visible: boolean) => void;
  countdown: number | undefined;
  unlockTimer: number | undefined;
  now: () => number;
  checkRequest: number;
  readonly internals: ElementInternals | undefined;
  characterTimer: number | undefined;
  lastCharacter: string;
  touch: boolean;
  capsDismissed: boolean;
  capsLock: boolean;
  syncForm: () => void;
  restoringFocus: boolean;
  action: (action: string) => void;
  readonly committed: () => void;
  shift: boolean;
  focused: boolean;
  ruleText: (rule: WarPasswordInputRule) => string;
  measure: () => WarPasswordInputEstimate;
  lockMessage: () => string;
  readonly paste: (event: Event) => void;
  readonly blockCopy: (event: Event) => void;
  readonly fieldBlur: () => void;
  proceed: () => void;
  helpOpen: boolean;
  status: () => string;
  readonly syncMaskScroll: () => void;
  readonly handleInput: (event: InputEvent) => void;
  readonly handleFieldKey: (event: KeyboardEvent) => void;
  readonly commit: () => void;
  readonly releaseHold: () => void;
  readonly holdKey: (event: KeyboardEvent) => void;
  readonly toggle: () => void;
  readonly pressClear: () => void;
  form: HTMLFormElement | undefined;
  readonly formSubmitted: () => void;
  readonly pageHidden: () => void;
  startTimers: () => void;
  hideTimer: number | undefined;
  runCheck: () => Promise<void>;
  estimate: WarPasswordInputEstimate;
}

/** The element with its private members visible to the base classes. */
export type PasswordInputHost = Pick<WarPasswordInput, keyof WarPasswordInput> & PasswordInputHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getPasswordInputHost(element: WarElement): PasswordInputHost {
  return element as unknown as PasswordInputHost;
}
