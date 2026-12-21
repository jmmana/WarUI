import { type WarPivotGridStateEnvelope, type WarPivotGridStatePayload, STATE_SCHEMA_VERSION, STATE_COMPONENT, type WarPivotGridStateSlice, WarPivotGridStateError, STATE_SLICES } from './pivot-state-types.js';

export function isStateEnvelope(v: unknown): v is WarPivotGridStateEnvelope {
  if (!v || typeof v !== 'object') return false;
  const e = v as Record<string, unknown>;
  return (
    Number.isInteger(e['schemaVersion']) &&
    typeof e['component'] === 'string' &&
    typeof e['createdAt'] === 'string' &&
    !Number.isNaN(Date.parse(e['createdAt'])) &&
    !!e['payload'] &&
    typeof e['payload'] === 'object'
  );
}


/** JSON with sorted keys, so equal states compare equal. */
export function stable(v: unknown): string {
  const seen = (x: unknown): unknown => {
    if (Array.isArray(x)) return x.map(seen);
    if (x && typeof x === 'object') {
      const o: Record<string, unknown> = {};
      for (const k of Object.keys(x).sort()) {
        const val = (x as Record<string, unknown>)[k];
        if (val !== undefined && typeof val !== 'function') o[k] = seen(val);
      }
      return o;
    }
    return x;
  };
  return JSON.stringify(seen(v));
}


export const clone = <T>(v: T): T =>
  v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T);


export function envelope(
  payload: WarPivotGridStatePayload,
  appTag?: string,
  now = new Date(),
): WarPivotGridStateEnvelope {
  return {
    schemaVersion: STATE_SCHEMA_VERSION,
    component: STATE_COMPONENT,
    createdAt: now.toISOString(),
    ...(appTag ? { appTag } : {}),
    payload,
  };
}


/** The slices of a payload that survive `include` / `exclude`. */
export function pickSlices(
  payload: WarPivotGridStatePayload,
  include?: readonly WarPivotGridStateSlice[],
  exclude?: readonly WarPivotGridStateSlice[],
): WarPivotGridStatePayload {
  if (include && exclude)
    throw new WarPivotGridStateError(
      'config-include-exclude',
      'Use either include or exclude, not both.',
    );
  const out: WarPivotGridStatePayload = {};
  for (const s of STATE_SLICES) {
    if (include && !include.includes(s)) continue;
    if (exclude?.includes(s)) continue;
    if (payload[s] !== undefined) out[s] = payload[s];
  }
  if (payload.extensions && !include) out.extensions = payload.extensions;
  return out;
}


export function changedSlices(
  a: WarPivotGridStatePayload,
  b: WarPivotGridStatePayload,
): WarPivotGridStateSlice[] {
  return STATE_SLICES.filter((s) => stable(a[s]) !== stable(b[s]));
}


/** Unknown properties of a payload, to be re-saved under `extensions`. */
export function splitExtensions(
  payload: Record<string, unknown>,
): WarPivotGridStatePayload {
  const out: WarPivotGridStatePayload = {};
  const ext: Record<string, unknown> = {
    ...(payload['extensions'] as Record<string, unknown> | undefined),
  };
  for (const [k, v] of Object.entries(payload)) {
    if ((STATE_SLICES as readonly string[]).includes(k))
      out[k as WarPivotGridStateSlice] = v;
    else if (k !== 'extensions') ext[k] = v;
  }
  if (Object.keys(ext).length) out.extensions = ext;
  return out;
}


/** Removes keys that could carry executable formatting from a payload. */
export function stripCustom(
  payload: WarPivotGridStatePayload,
): WarPivotGridStatePayload {
  const walk = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') {
      const o: Record<string, unknown> = {};
      for (const [k, x] of Object.entries(v)) {
        if (k === 'formatter' || k === 'formatFunction' || k === 'render')
          continue;
        o[k] = walk(x);
      }
      return o;
    }
    return v;
  };
  return walk(payload) as WarPivotGridStatePayload;
}
