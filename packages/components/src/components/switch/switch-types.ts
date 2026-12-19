import { nothing } from 'lit';
import type { WarSwitchState } from './switch-state.js';

export type WarSwitchCause = 'pointer' | 'keyboard' | 'programmatic' | 'reset';

export interface WarSwitchChangeDetail {
  checked: boolean;
  indeterminate: boolean;
  state: WarSwitchState;
  /** Form text of the new state (empty when nothing is submitted). */
  value: string;
  /** The mapped value of the new state with its original type. */
  mapped: unknown;
  previousState: WarSwitchState;
  cause: WarSwitchCause;
}
