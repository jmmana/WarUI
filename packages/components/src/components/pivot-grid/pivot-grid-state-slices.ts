import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridValue } from './pivot-engine.js';
import type { WarPivotGridExpansionState, WarPivotGridSetStateOptions } from './pivot-grid-state-types.js';
import { stable } from './pivot-state.js';
import type { WarPivotGridStateDiagnostic, WarPivotGridStateSlice } from './pivot-state.js';

type Payload = Record<string, unknown>;
type Current = ReturnType<PivotGridHost['getStatePayload']>;

/** Applies the field slice when it differs from the current one. */
function applyFields(
  host: PivotGridHost,
  payload: Payload,
  current: Current,
  applied: WarPivotGridStateSlice[],
) {
  host.batchUpdate((g) => {
    const f = payload.fields as
      | {
          rows?: string[];
          columns?: string[];
          values?: WarPivotGridValue[];
        }
      | undefined;
    if (f && stable(f) !== stable(current.fields)) {
      if (f.rows) g.rows = [...f.rows];
      if (f.columns) g.columns = [...f.columns];
      if (f.values) g.values = [...f.values];
      applied.push('fields');
    }
  });
}

/** Applies the layout and widths slices when they differ. */
function applyLayoutSlices(
  host: PivotGridHost,
  payload: Payload,
  same: (s: WarPivotGridStateSlice) => boolean,
  applied: WarPivotGridStateSlice[],
) {
  const layout = payload.layout as Record<string, unknown> | undefined;
  const widths = payload.widths as Record<string, number> | undefined;
  if ((layout && !same('layout')) || (widths && !same('widths'))) {
    host.setLayoutState({
      ...host.getLayoutState(),
      ...(layout && !same('layout') ? layout : {}),
      ...(widths && !same('widths') ? { columnWidths: widths } : {}),
    });
    if (layout && !same('layout')) applied.push('layout');
    if (widths && !same('widths')) applied.push('widths');
  }
}

/** Applies the filter slice, merging with the current filters on request. */
function applyFilters(
  host: PivotGridHost,
  payload: Payload,
  current: Current,
  options: WarPivotGridSetStateOptions,
) {
  let incoming = payload.filters as { filters?: Record<string, unknown> };
  if (options.mergeMode === 'merge') {
    const cur = current.filters as { filters?: Record<string, unknown> };
    incoming = {
      ...incoming,
      filters: { ...cur.filters, ...incoming.filters },
    };
  }
  host.setFilterState(incoming);
}

/** Applies every slice of a payload that differs from the current state. */
export function applyStateSlices(
  host: PivotGridHost,
  payload: Payload,
  current: Current,
  options: WarPivotGridSetStateOptions,
  diagnostics: WarPivotGridStateDiagnostic[],
): WarPivotGridStateSlice[] {
  const applied: WarPivotGridStateSlice[] = [];
  applyFields(host, payload, current, applied);
  const same = (s: WarPivotGridStateSlice) =>
    stable(payload[s]) === stable(current[s]);
  applyLayoutSlices(host, payload, same, applied);
  if (payload.expansion && !same('expansion')) {
    host.setExpansionState(
      payload.expansion as WarPivotGridExpansionState,
      diagnostics,
    );
    applied.push('expansion');
  }
  if (payload.filters && !same('filters')) {
    applyFilters(host, payload, current, options);
    applied.push('filters');
  }
  if (payload.sorts && !same('sorts')) {
    host.setSortState(payload.sorts);
    applied.push('sorts');
  }
  if (payload.formats && !same('formats')) {
    host.setFormatState(payload.formats);
    applied.push('formats');
  }
  return applied;
}
