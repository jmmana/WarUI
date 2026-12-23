import { defaultOrder } from './tri-state-values.js';

export type WarTriState = (typeof defaultOrder)[number];

export type Source = 'pointer' | 'keyboard' | 'programmatic' | 'reset';

export interface WarTriStateChangeDetail {
  state: WarTriState;
  previousState: WarTriState;
  indeterminate: boolean;
  checked: boolean;
  value: string;
  source: Source;
}
