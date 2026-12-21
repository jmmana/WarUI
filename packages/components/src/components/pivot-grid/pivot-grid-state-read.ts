import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridLayoutStateSnapshot } from './pivot-grid-render-types.js';
import type { WarPivotGridExpansionState, WarPivotGridMemberAxis, WarPivotGridPivotState } from './pivot-grid-state-types.js';
import { STATE_SLICES, clone, describeState, envelope, isStateEnvelope, minify, pickSlices, stable, summaryText, validateState } from './pivot-state.js';
import type { WarPivotGridStateDiagnostic, WarPivotGridStateEnvelope, WarPivotGridStatePayload, WarPivotGridStateSlice, WarPivotGridSummaryOptions } from './pivot-state.js';
import { pathOfKey } from './pivot-view.js';

/** Executes activePayload for WarPivotGrid. */
export function handleActivePayload(host: PivotGridHost): WarPivotGridStatePayload | undefined {
  return host.viewList.find((v) => v.id === host.activeViewId)?.state.payload;
}

/** Executes getDirtySlices for WarPivotGrid. */
export function getDirtySlices(host: PivotGridHost): WarPivotGridStateSlice[] {
  const saved = host.activePayload();
  if (!saved) return [];
  const now = host.getStatePayload();
  return STATE_SLICES.filter(
    (s) =>
      saved[s] !== undefined &&
      stable(minify(saved[s])) !== stable(minify(now[s])),
  );
}

/** Executes isDirty for WarPivotGrid. */
export function isDirty(host: PivotGridHost): boolean {
  return host.getDirtySlices().length > 0;
}

/** Executes describeState for WarPivotGrid. */
export function formatDescribeState(host: PivotGridHost, state: unknown = host.getStatePayload(), options: WarPivotGridSummaryOptions = {},): { slice: string; text: string }[] {
  const labels: Record<string, string> = {};
  for (const f of host.fieldDefs)
    labels[f.name] = (f as { caption?: string }).caption ?? f.name;
  const body = (
    isStateEnvelope(state) ? state.payload : state
  ) as WarPivotGridStatePayload;
  return describeState(body, { labels, ...options });
}

/** Executes renderStateChrome for WarPivotGrid. */
export function renderStateChrome(host: PivotGridHost): TemplateResult | typeof nothing {
  const o = host.stateOptions;
  const bits: TemplateResult[] = [];
  if (o?.views?.picker)
    bits.push(
      html`<label class="view-picker"
        >View
        <select
          data-action="view-picker"
          @change=${(e: Event) => {
            const v = (e.target as HTMLSelectElement).value;
            if (v) host.loadView(v);
          }}
        >
          <option value="">(none)</option>
          ${host.listViews().map((v) => html`<option value=${v.id} ?selected=${v.id === host.activeViewId}>${v.name}</option>`)}
        </select></label
      >`,
    );
  if (o?.history?.panel)
    bits.push(
      html`<ol class="history-panel" aria-label="History">
        ${host.stateHistory.list().map((h, i) => html`<li><button type="button" data-history=${i} @click=${() => host.goToHistoryIndex(i)}>${h.label}</button></li>`)}
      </ol>`,
    );
  if (o?.reporting?.showStateSummary)
    bits.push(
      html`<p
        class="state-summary"
        role="note"
        data-position=${o.reporting.summaryPosition ?? 'top'}
      >
        ${summaryText(host.describeState())}
      </p>`,
    );
  return bits.length
    ? html`<div class="state-chrome" part="state-chrome">${bits}</div>`
    : nothing;
}

/** Executes getLayoutState for WarPivotGrid. */
export function getLayoutState(host: PivotGridHost): WarPivotGridLayoutStateSnapshot {
  const list = (axis: WarPivotGridMemberAxis) =>
    [...host.overrides[axis]].map(([k, expanded]) => ({
      path: pathOfKey(k),
      expanded,
    }));
  return {
    version: LAYOUT_STATE_VERSION,
    layoutForm: host.layoutForm,
    compactIndent: host.compactIndent,
    viewMode: host.viewMode,
    defaultExpandDepth: host.defaultExpandDepth,
    expansion: { rows: list('rows'), columns: list('columns') },
    columnWidths: Object.fromEntries(host.manualWidths),
  };
}

export const LAYOUT_STATE_VERSION = 1;

export interface FieldDef {
  name: string;
  caption?: string;
  displayFolder?: string;
  allowedAreas?: readonly string[];
  allowRemove?: boolean;
  dataType?: string;
  visible: boolean;
}

/** Executes getStatePayload for WarPivotGrid. */
export function getStatePayload(host: PivotGridHost): WarPivotGridStatePayload {
  const layout = host.getLayoutState();
  const mode = host.stateOptions?.persistence?.expansionMode ?? 'paths';
  return {
    fields: clone({
      rows: host.rows,
      columns: host.columns,
      values: host.values,
    }),
    layout: {
      layoutForm: layout.layoutForm,
      compactIndent: layout.compactIndent,
      viewMode: layout.viewMode,
    },
    expansion: host.getExpansionState(mode),
    widths: clone(layout.columnWidths ?? {}),
    filters: clone(host.getFilterState()),
    sorts: clone(host.getSortState()),
    formats: clone(host.getFormatState()),
    ...(host.stateExtensions ? { extensions: host.stateExtensions } : {}),
  };
}

/** Executes getState for WarPivotGrid. */
export function getState(host: PivotGridHost, options: { envelope?: boolean; include?: readonly WarPivotGridStateSlice[]; exclude?: readonly WarPivotGridStateSlice[]; } = {},): WarPivotGridStatePayload | WarPivotGridStateEnvelope {
  const payload = pickSlices(
    host.getStatePayload(),
    options.include,
    options.exclude,
  );
  return options.envelope
    ? envelope(payload, host.stateOptions?.stateAppTag)
    : payload;
}

/** Executes validateState for WarPivotGrid. */
export function handleValidateState(host: PivotGridHost, state: unknown): WarPivotGridStateDiagnostic[] {
  return validateState(state);
}

/** Executes getExpansionState for WarPivotGrid. */
export function getExpansionState(host: PivotGridHost, mode: 'paths' | 'level' | 'all' = host.stateOptions?.persistence ?.expansionMode ?? 'paths',): WarPivotGridExpansionState {
  if (mode === 'all') return { mode, level: -1 };
  if (mode === 'level') return { mode, level: host.defaultExpandDepth ?? 0 };
  const resolver = host.stateOptions?.memberKeyResolver;
  const key = (p: readonly string[]) =>
    resolver ? p.map((m, i) => resolver(m, i, p.slice(0, i + 1))) : [...p];
  const list = (axis: WarPivotGridMemberAxis) =>
    [...host.overrides[axis]].map(([k, expanded]) => ({
      path: key(pathOfKey(k)),
      expanded,
    }));
  return {
    mode,
    level: host.defaultExpandDepth ?? 0,
    rows: list('rows'),
    columns: list('columns'),
  };
}

/** Executes getPivotState for WarPivotGrid. */
export function getPivotState(host: PivotGridHost): WarPivotGridPivotState {
  const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v ?? null)) as T;
  return {
    version: 1,
    fields: {
      rows: plain(host.rows),
      columns: plain(host.columns),
      values: plain(host.values),
    },
    layout: plain(host.getLayoutState()),
    format: plain(host.getFormatState()),
    ...(host.chartTypeValue
      ? {
          chartType: host.chartTypeValue,
          chartTypeManual: host.chartTypeManual,
        }
      : {}),
  };
}
