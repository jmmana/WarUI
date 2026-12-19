import { type WarStepperStatus, type WarStepperStep } from './stepper-model.js';

export type WarStepperCause =
  'api' | 'next' | 'back' | 'header' | 'keyboard' | 'swipe' | 'url';

export type WarStepperVariant =
  | 'default'
  | 'compact'
  | 'dot'
  | 'segmented'
  | 'progress'
  | 'mobile-dots'
  | 'mobile-text'
  | 'mobile-progress';

export interface WarStepperStatusDef {
  icon?: string;
  label?: string;
  color?: string;
}

export interface WarStepperProblem {
  type: 'duplicate-id' | 'missing-label' | 'missing-name' | 'empty';
  message: string;
}

export interface WarStepperState {
  active: number;
  id: string;
  count: number;
  statuses: WarStepperStatus[];
  completed: string[];
  skipped: string[];
  visited: string[];
  pending: boolean;
  finished: boolean;
}

export interface Item extends WarStepperStep {
  id: string;
  element: HTMLElement | null;
}
