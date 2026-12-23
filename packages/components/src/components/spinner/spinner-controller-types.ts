import type { WarSpinnerRoleMode } from './spinner-a11y.js';
import type { WarSpinnerClock, WarSpinnerMode, WarSpinnerStallDetail } from './spinner-reliability-clock.js';

/** Configuration options for the framework-agnostic headless spinner controller. */
export interface SpinnerControllerOptions {
  spinning?: boolean;
  determinate?: boolean;
  value?: number;
  min?: number;
  max?: number;
  label?: string;
  cancelLabel?: string;
  cancelable?: boolean;
  decorative?: boolean;
  role?: WarSpinnerRoleMode;
  mode?: WarSpinnerMode;
  valueTextTemplate?: string;
  respectReducedMotion?: boolean;
  announce?: boolean;
  announceIntervalMs?: number;
  completionText?: string;
  stallTimeoutMs?: number;
  showElapsedAfterMs?: number;
  slowHintLabel?: string;
  clock?: WarSpinnerClock;
  onStall?: (detail: WarSpinnerStallDetail) => void;
  onCancel?: (detail: { elapsed: number }) => void;
}

/** Public state exposed by `createSpinnerController()`. */
export interface SpinnerControllerState {
  spinning: boolean;
  determinate: boolean;
  value: number;
  min: number;
  max: number;
  fraction: number;
  percent: number;
  label: string;
  valueText: string;
  role: 'progressbar' | 'status' | 'none' | undefined;
  mode: WarSpinnerMode;
  decorative: boolean;
  cancelable: boolean;
  canceled: boolean;
  reducedMotion: boolean;
  stalled: boolean;
  slowHintShown: boolean;
  slowHintText: string;
  announcement: string;
  destroyed: boolean;
}

/** WAI-ARIA and data attributes returned by `controller.getSpinnerProps()`. */
export interface SpinnerControllerAriaProps {
  role?: 'progressbar' | 'status' | 'none';
  'aria-label'?: string;
  'aria-busy'?: 'true' | 'false';
  'aria-hidden'?: 'true';
  'aria-valuemin'?: string;
  'aria-valuemax'?: string;
  'aria-valuenow'?: string;
  'aria-valuetext'?: string;
  'data-war-spinning': 'true' | 'false';
  'data-war-mode': WarSpinnerMode;
  'data-war-determinate': 'true' | 'false';
}

/** Label attributes returned by `controller.getLabelProps()`. */
export interface SpinnerControllerLabelProps {
  id: string;
  'aria-hidden'?: 'true';
  textContent: string;
}

/** Cancel button attributes returned by `controller.getCancelButtonProps()`. */
export interface SpinnerControllerCancelProps {
  type: 'button';
  hidden: boolean;
  disabled: boolean;
  'aria-disabled': 'true' | 'false';
  'aria-label': string;
  onClick: () => void;
}

/** Headless spinner state, progress, stall & ARIA controller returned by `createSpinnerController()`. */
export interface SpinnerController {
  getState(): SpinnerControllerState;
  setState(patch: Partial<SpinnerControllerOptions>): void;
  setValue(value: number): void;
  setSpinning(spinning: boolean): void;
  cancel(): boolean;
  getSpinnerProps(): SpinnerControllerAriaProps;
  getLabelProps(): SpinnerControllerLabelProps;
  getCancelButtonProps(): SpinnerControllerCancelProps;
  subscribe(listener: (state: SpinnerControllerState) => void): () => void;
  destroy(): void;
}
