import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridSetStateOptions } from './pivot-grid-state-types.js';
import { STATE_COMPONENT, STATE_SCHEMA_VERSION, WarPivotGridStateError, isStateEnvelope, migrateState, parseState, pickSlices, sanitize, splitExtensions, stripCustom, validateState } from './pivot-state.js';
import type { WarPivotGridStateDiagnostic, WarPivotGridStateEnvelope, WarPivotGridStateSlice } from './pivot-state.js';

/** Why a state was refused. */
export interface StateRejection {
  code: string;
  message: string;
}

/** Security settings of the state persistence. */
type StateSecurity = NonNullable<
  NonNullable<PivotGridHost['stateOptions']>['persistence']
>['security'];

/** Parses, size-checks and sanitizes the raw input of a state. */
export function parseRawState(
  input: unknown,
  sec: NonNullable<StateSecurity>,
  diagnostics: WarPivotGridStateDiagnostic[],
): { raw: unknown } | StateRejection {
  const raw =
    typeof input === 'string' ? parseState(input, sec, diagnostics) : input;
  if (typeof input !== 'string' && sec.maxBytes !== undefined) {
    const size = JSON.stringify(input ?? null).length;
    if (size > sec.maxBytes) {
      diagnostics.push({
        code: 'too-large',
        path: '$',
        severity: 'error',
        message: `The state is larger than ${sec.maxBytes} bytes.`,
      });
      return { code: 'too-large', message: diagnostics[0]?.message ?? '' };
    }
  }
  if (raw === undefined)
    return {
      code: diagnostics[0]?.code ?? 'not-json',
      message: diagnostics[0]?.message ?? 'Unreadable state.',
    };
  const clean = sanitize(raw, sec, diagnostics);
  if (diagnostics.some((d) => d.code === 'too-deep'))
    return { code: 'too-deep', message: 'The state is nested too deeply.' };
  return { raw: clean };
}

/** Migrates the envelope of a state and returns its body. */
export function openStateEnvelope(
  host: PivotGridHost,
  raw: unknown,
): { body: Record<string, unknown> } | StateRejection {
  let env: WarPivotGridStateEnvelope | undefined;
  if (isStateEnvelope(raw)) {
    if (raw.component !== STATE_COMPONENT)
      return {
        code: 'wrong-component',
        message: `The state is for "${raw.component}", not ${STATE_COMPONENT}.`,
      };
    if (raw.schemaVersion > STATE_SCHEMA_VERSION)
      return {
        code: 'unsupported-version',
        message: `Schema version ${raw.schemaVersion} is newer than ${STATE_SCHEMA_VERSION}.`,
      };
    try {
      const m = migrateState(raw);
      env = m.envelope;
      if (m.steps.length)
        host.emit('state-migrated', {
          from: raw.schemaVersion,
          to: env.schemaVersion,
          steps: m.steps,
        });
    } catch (e) {
      return {
        code: (e as WarPivotGridStateError).code ?? 'migration',
        message: (e as Error).message,
      };
    }
  }
  return { body: (env?.payload ?? raw) as Record<string, unknown> };
}

/** Validates the body and reduces it to the slices that may be applied. */
export function parseStatePayload(
  host: PivotGridHost,
  body: Record<string, unknown>,
  options: WarPivotGridSetStateOptions,
  sec: NonNullable<StateSecurity>,
  diagnostics: WarPivotGridStateDiagnostic[],
): { payload: ReturnType<typeof splitExtensions> } | StateRejection {
  const trusted =
    !sec.trustedSources ||
    (options.origin !== undefined &&
      sec.trustedSources.includes(options.origin));
  diagnostics.push(...validateState(body));
  const errors = diagnostics.filter((d) => d.severity === 'error');
  if (diagnostics.length) host.emit('state-diagnostics', { diagnostics });
  if (options.mode === 'strict' && errors.length)
    return {
      code: 'invalid-state',
      message: 'The state has errors; nothing was changed.',
    };
  let payload = splitExtensions(body);
  for (const d of errors) {
    const slice =
      /\.(fields|layout|expansion|widths|filters|sorts|formats)\b/.exec(
        d.path,
      )?.[1];
    if (slice) delete payload[slice as WarPivotGridStateSlice];
  }
  if (!trusted || sec.allowCustomFormatters !== true)
    payload = stripCustom(payload);
  payload = pickSlices(payload, options.include, options.exclude);
  if (payload.extensions === undefined && !options.include)
    host.stateExtensions = undefined;
  if (payload.extensions) host.stateExtensions = payload.extensions;
  return { payload };
}
