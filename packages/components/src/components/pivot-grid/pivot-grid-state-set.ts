import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridSetStateOptions, WarPivotGridSetStateResult } from './pivot-grid-state-types.js';
import { WarPivotGridStateError, clone } from './pivot-state.js';
import type { WarPivotGridStateDiagnostic } from './pivot-state.js';
import { openStateEnvelope, parseStatePayload, parseRawState } from './pivot-grid-state-intake.js';
import type { StateRejection } from './pivot-grid-state-intake.js';
import { applyStateSlices } from './pivot-grid-state-slices.js';

/** Executes setState for WarPivotGrid. */
export function setState(host: PivotGridHost, input: unknown, options: WarPivotGridSetStateOptions = {},): WarPivotGridSetStateResult {
  if (options.include && options.exclude)
    throw new WarPivotGridStateError(
      'config-include-exclude',
      'Use either include or exclude, not both.',
    );
  const sec = host.stateOptions?.persistence?.security ?? {};
  const diagnostics: WarPivotGridStateDiagnostic[] = [];
  const reject = ({ code, message }: StateRejection) => {
    host.emit('state-rejected', { code, message, diagnostics });
    return { ok: false, code, applied: [], diagnostics } as WarPivotGridSetStateResult;
  };
  const read = parseRawState(input, sec, diagnostics);
  if ('code' in read) return reject(read);
  const opened = openStateEnvelope(host, read.raw);
  if ('code' in opened) return reject(opened);
  const prepared = parseStatePayload(host, opened.body, options, sec, diagnostics);
  if ('code' in prepared) return reject(prepared);
  const { payload } = prepared;
  const current = host.getStatePayload();
  host.stateSilent += 1;
  let applied;
  try {
    applied = applyStateSlices(host, payload, current, options, diagnostics);
  } finally {
    host.stateSilent -= 1;
  }
  host.statePending.add(options.source ?? 'programmatic');
  if (options.label) host.stateLabel = options.label;
  host.flushState();
  host.emit('state-restored', {
    state: clone(payload),
    applied,
    animate: options.animateRestore ?? false,
  });
  return { ok: true, applied, diagnostics };
}
