import type { WarToastActionDismiss, WarToastActionDuration, WarToastCloseButton, WarToastOverflow, WarToastType } from './toast-store.js';

export type WarToasterPosition =
  | 'top-start'
  | 'top-center'
  | 'top-end'
  | 'middle-start'
  | 'middle-center'
  | 'middle-end'
  | 'bottom-start'
  | 'bottom-center'
  | 'bottom-end';

export type WarToasterDurationByType = Partial<Record<WarToastType, number>>;

export type WarToasterQueueOverflow = WarToastOverflow;

export type WarToasterActionDismiss = WarToastActionDismiss;

export type WarToasterActionDuration = WarToastActionDuration;

export type WarToasterCloseButton = WarToastCloseButton;

export type WarToasterActionLayout = 'inline' | 'stacked';

export type WarToasterProgress = 'none' | 'bar' | 'ring' | 'text';

export type WarToasterStackOrder = 'auto' | 'newest-top' | 'newest-bottom';

export type WarToasterPauseScope = 'toast' | 'region';

export type WarToasterTimerStart = 'visible' | 'enqueued';

export type WarToasterTransition = 'slide' | 'fade' | 'scale' | 'none';

export type WarToasterMotion = 'system' | 'reduce' | 'full';

export type WarToasterSize = 'sm' | 'md' | 'lg';

export type WarToasterDensity = 'compact' | 'comfortable' | 'spacious';

export type WarToasterSwipeDirection = 'left' | 'right' | 'up' | 'down';

export type WarToasterPoliteness = Partial<
  Record<WarToastType, 'polite' | 'assertive'>
>;

/** Extra class names for the elements inside each toast. */
export type WarToasterClassNames = Partial<
  Record<'toast' | 'title' | 'description' | 'action' | 'close', string>
>;

export interface Swipe {
  id: string;
  x: number;
  y: number;
  at: number;
  direction?: WarToasterSwipeDirection;
}

export interface ActionState {
  confirm?: string;
  busy?: string;
  failed?: string;
}
