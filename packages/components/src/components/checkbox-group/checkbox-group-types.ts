import type { WarCheckboxGroup } from './war-checkbox-group.js';

export interface WarCheckboxGroupOption {
  value?: unknown;
  label?: string;
  description?: string;
  icon?: string;
  image?: string;
  group?: string;
  children?: readonly WarCheckboxGroupOption[];
  disabled?: boolean;
  hidden?: boolean;
  exclusive?: boolean;
  dependsOn?: unknown;
  metadata?: Readonly<Record<string, unknown>>;
  tags?: readonly string[];
  [key: string]: unknown;
}

export interface WarCheckboxGroupFields {
  value?: string;
  label?: string;
  description?: string;
  disabled?: string;
  hidden?: string;
  group?: string;
  icon?: string;
  image?: string;
  tags?: string;
  metadata?: string;
  children?: string;
}

export interface WarCheckboxGroupSelectionDetail {
  value: readonly unknown[];
  previousValue: readonly unknown[];
  added: readonly unknown[];
  removed: readonly unknown[];
  source:
    | 'user'
    | 'options'
    | 'reset'
    | 'select-all'
    | 'invert'
    | 'clear'
    | 'rule'
    | 'range';
}

export type WarCheckboxGroupValidator = (
  value: readonly unknown[],
  group: WarCheckboxGroup,
) => string | undefined | void | Promise<string | undefined | void>;
