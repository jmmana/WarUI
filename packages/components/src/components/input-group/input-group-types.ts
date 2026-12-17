import {
  type WarInputGroupPart,
  type WarInputGroupValues,
} from './input-group-model.js';

export type WarInputGroupStatus =
  'none' | 'error' | 'warning' | 'success' | 'info';

export type WarInputGroupValidator = (
  value: string,
  values: WarInputGroupValues,
) => string;

export type WarInputGroupTransform = (value: string, part: string) => string;

export type WarInputGroupSource = 'user' | 'api' | 'reset';

export interface WarInputGroupChangeDetail {
  value: string;
  values: WarInputGroupValues;
  part: string;
  source: WarInputGroupSource;
}

export interface WarInputGroupActionDetail {
  action: string;
  value: string;
  values: WarInputGroupValues;
}

export interface WarInputGroupState {
  value: string;
  values: WarInputGroupValues;
  status: WarInputGroupStatus;
  dirty: boolean;
  touched: boolean;
  loading: boolean;
  errors: WarInputGroupValues;
  tags: string[];
  filters: string[];
}

export interface WarInputGroupSchema {
  label?: string;
  prefix?: string;
  suffix?: string;
  fields: readonly WarInputGroupPart[];
}

/** Resolved presentation values of one input part. */
export interface WarInputGroupPartView {
  off: boolean;
  name: string;
  value: string;
  invalid: unknown;
  width: string;
}
