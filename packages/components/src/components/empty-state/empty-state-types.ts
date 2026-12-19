import { presets } from './empty-state-constants.js';

export type Persist = typeof import('./features/persist.js');

export type WarEmptyStateType = keyof typeof presets;

export type PresetAction = (typeof presets)[WarEmptyStateType][3];

export interface WarEmptyStatePreset {
  title?: string;
  description?: string;
  type?: WarEmptyStateType;
}

export type WarEmptyStateDataState =
  | 'loading'
  | 'error'
  | 'empty'
  | 'no-results'
  | 'filled'
  | 'partial'
  | 'invalid';

export interface WarEmptyStateBinding<TItem = unknown> {
  items?: readonly TItem[];
  state?: WarEmptyStateDataState;
  filtered?: boolean;
  invalid?: boolean;
}

export interface WarEmptyStateLink {
  label: string;
  href: string;
}

export interface WarEmptyStateStep {
  label: string;
  done?: boolean;
}

export interface WarEmptyStateActionDetail<TContext = unknown> {
  action:
    | Exclude<PresetAction, ''>
    | 'custom'
    | 'import'
    | 'sample'
    | 'suggestion'
    | 'support'
    | 'dismiss'
    | 'undo'
    | 'tutorial';
  source: 'user' | 'connection' | 'timer';
  context?: TContext;
  value?: string;
  files?: readonly File[];
}

export interface WarEmptyStateVisibilityDetail {
  state: WarEmptyStateDataState;
}

export type WarEmptyStateInteractionDetail = Pick<
  WarEmptyStateActionDetail,
  'action' | 'source'
>;

export interface WarEmptyStateEventMap {
  'war-error': CustomEvent<{ error: unknown }>;
  'war-announce': CustomEvent<{ message: string }>;
  'war-localechange': CustomEvent<{ locale: string; direction: 'ltr' | 'rtl' }>;

  'war-action': CustomEvent<WarEmptyStateActionDetail>;
  'war-show': CustomEvent<WarEmptyStateVisibilityDetail>;
  'war-hide': CustomEvent<WarEmptyStateVisibilityDetail>;
  'war-interaction': CustomEvent<WarEmptyStateInteractionDetail>;
}
