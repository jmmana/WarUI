import { type WarPivotGridStateSlice, type WarPivotGridStateEnvelope, type WarPivotGridStateDiagnostic, STATE_COMPONENT, STATE_SCHEMA_VERSION, STATE_SLICES } from './pivot-state-types.js';
import { isStateEnvelope } from './pivot-state-slices.js';

// validation

const SHAPES: Record<WarPivotGridStateSlice, 'array' | 'object'> = {
  fields: 'object',
  layout: 'object',
  expansion: 'object',
  widths: 'object',
  filters: 'object',
  sorts: 'object',
  formats: 'object',
};


/** Checks the component and version of an envelope; returns its payload. */
function checkEnvelope(
  state: WarPivotGridStateEnvelope,
  out: WarPivotGridStateDiagnostic[],
): Record<string, unknown> {
  if (state.component !== STATE_COMPONENT)
    out.push({
      code: 'wrong-component',
      path: '$.component',
      severity: 'error',
      message: `The state is for "${state.component}", not ${STATE_COMPONENT}.`,
    });
  if (state.schemaVersion > STATE_SCHEMA_VERSION)
    out.push({
      code: 'unsupported-version',
      path: '$.schemaVersion',
      severity: 'error',
      message: `Schema version ${state.schemaVersion} is newer than ${STATE_SCHEMA_VERSION}.`,
    });
  return state.payload;
}

/** Checks that each known slice has the right shape and flags unknown keys. */
function checkSlices(
  payload: Record<string, unknown>,
  base: string,
  out: WarPivotGridStateDiagnostic[],
) {
  for (const [k, v] of Object.entries(payload)) {
    if (k === 'extensions') continue;
    if (!(STATE_SLICES as readonly string[]).includes(k)) {
      out.push({
        code: 'unknown-property',
        path: `${base}.${k}`,
        severity: 'warning',
        message: `Unknown property "${k}"; it is kept under extensions.`,
      });
      continue;
    }
    const want = SHAPES[k as WarPivotGridStateSlice];
    const ok =
      want === 'array'
        ? Array.isArray(v)
        : !!v && typeof v === 'object' && !Array.isArray(v);
    if (!ok)
      out.push({
        code: 'invalid-slice',
        path: `${base}.${k}`,
        severity: 'error',
        message: `The slice "${k}" must be an ${want}.`,
      });
  }
}

export function validateState(state: unknown): WarPivotGridStateDiagnostic[] {
  const out: WarPivotGridStateDiagnostic[] = [];
  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    out.push({
      code: 'invalid-type',
      path: '$',
      severity: 'error',
      message: 'The state must be an object.',
    });
    return out;
  }
  const payload = isStateEnvelope(state)
    ? checkEnvelope(state, out)
    : (state as Record<string, unknown>);
  const base = isStateEnvelope(state) ? '$.payload' : '$';
  checkSlices(payload, base, out);
  const f = payload['fields'] as Record<string, unknown> | undefined;
  if (f && typeof f === 'object')
    for (const k of ['rows', 'columns', 'values'])
      if (f[k] !== undefined && !Array.isArray(f[k]))
        out.push({
          code: 'invalid-type',
          path: `${base}.fields.${k}`,
          severity: 'error',
          message: `fields.${k} must be an array.`,
        });
  return out;
}
