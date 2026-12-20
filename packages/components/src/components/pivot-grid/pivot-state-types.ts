/** State persistence helpers of the pivot grid: envelope, slices, migrations, history, views, URL. */

export const STATE_SCHEMA_VERSION = 1;

export const STATE_COMPONENT = 'WarPivotGrid';


export type WarPivotGridStateSlice =
  | 'fields'
  | 'layout'
  | 'expansion'
  | 'widths'
  | 'filters'
  | 'sorts'
  | 'formats';


export const STATE_SLICES: readonly WarPivotGridStateSlice[] = [
  'fields',
  'layout',
  'expansion',
  'widths',
  'filters',
  'sorts',
  'formats',
];


export type WarPivotGridStatePayload = Partial<
  Record<WarPivotGridStateSlice, unknown>
> & { extensions?: Record<string, unknown> };


export interface WarPivotGridStateEnvelope {
  schemaVersion: number;
  component: string;
  createdAt: string;
  appTag?: string;
  payload: WarPivotGridStatePayload;
}


export type WarPivotGridStateDiagnosticCode =
  | 'invalid-type'
  | 'unknown-property'
  | 'unsupported-version'
  | 'wrong-component'
  | 'missing-member'
  | 'forbidden-key'
  | 'too-large'
  | 'too-deep'
  | 'not-json'
  | 'invalid-slice';


export interface WarPivotGridStateDiagnostic {
  code: WarPivotGridStateDiagnosticCode;
  path: string;
  severity: 'error' | 'warning';
  message: string;
}


export class WarPivotGridStateError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'WarPivotGridStateError';
  }
}
