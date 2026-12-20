import { type WarPivotGridConditionalRule, type WarPivotGridRuleCell, evaluateRules } from './pivot-rules.js';
import { syncRegisterFormatPredicate, handleInvalidateFormatting, getFormattingStats, emitFormattingStats, getFormatState, setFormatState, handleSaveFormatState, loadFormatState } from './pivot-grid-conditional-formatting.js';
import { getPivotGridHost } from './pivot-grid-host.js';
import { openRuleEditor, closeRuleEditor, applyRuleDraft, handleShowRuleLegend, handleHideRuleLegend } from './pivot-grid-rule-editor.js';
import { handleActiveInside } from './pivot-grid-selection.js';
import type { WarPivotGridFormatState, WarPivotGridFormatStateResult } from './pivot-format-state.js';
import { handleMatrix, type RowItem } from './pivot-grid-row-columns.js';
import type { WarPivotGridExportReport, WarPivotGridCellRenderContext } from './pivot-grid-render-types.js';
import { formatExportReport } from './pivot-grid-export-formats.js';
import { handleSheetFormat } from './pivot-grid-value-formatting.js';
import { STATE_SCHEMA_VERSION, isStateEnvelope, type WarPivotGridStatePayload, StateHistory, type WarPivotGridView, type WarPivotGridStateSlice, type WarPivotGridStateEnvelope, type WarPivotGridStateDiagnostic } from './pivot-state.js';
import { getStatePayload, getState, handleValidateState, getExpansionState } from './pivot-grid-state-read.js';
import type { WarPivotGridExpansionState, WarPivotGridSetStateOptions, WarPivotGridSetStateResult } from './pivot-grid-state-types.js';
import { setExpansionState, setState } from './pivot-grid-state-apply.js';
import { handleScheduleState, handleFlushState } from './pivot-grid-state-saving.js';
import { handleAfterChange, emitHistory } from './pivot-grid-history.js';
import { PivotFilterModel } from './pivot-filter-model.js';
import { ChartBinding } from './pivot-chart.js';
import type { TableView } from './pivot-grid-table-view.js';
import type { TemplateResult } from 'lit';
import { PivotGridInteractionBase } from './pivot-grid-base-interaction.js';

/** Holds the conditional formatting, rule editor and state boot behavior of the pivot grid. */
export abstract class PivotGridConditionalBase extends PivotGridInteractionBase {
  protected ruleDraft:
    | {
        rules: WarPivotGridConditionalRule[];
        before: readonly WarPivotGridConditionalRule[];
        opener: Element | null;
        error?: string;
      }
    | undefined;


  protected legendOpen = false;


  protected legendLoad: Promise<void> | undefined;


  protected override async getUpdateComplete(): Promise<boolean> {
    let done = await super.getUpdateComplete();
    while (this.legendLoad) {
      await this.legendLoad;
      done = await super.getUpdateComplete();
    }
    return done;
  }


  protected ruleEditorFocus = false;


  protected readonly predicates = new Map<
    string,
    (cell: WarPivotGridRuleCell) => boolean
  >();


  /** Registers a predicate under an id so rules that use it can be saved. */
  registerFormatPredicate(id: string, fn: (cell: WarPivotGridRuleCell) => boolean,): void { syncRegisterFormatPredicate(getPivotGridHost(this), id, fn); }


  openRuleEditor(): void { openRuleEditor(getPivotGridHost(this)); }


  protected activeInside(): Element | null { return handleActiveInside(getPivotGridHost(this)); }


  closeRuleEditor(): void { closeRuleEditor(getPivotGridHost(this)); }


  protected applyRuleDraft(): void { applyRuleDraft(getPivotGridHost(this)); }


  /** Shows the legend of the rule descriptions. */
  showRuleLegend(): void { handleShowRuleLegend(getPivotGridHost(this)); }


  hideRuleLegend(): void { handleHideRuleLegend(getPivotGridHost(this)); }


  /** Drops cached formatters and statistics, then draws again. */
  invalidateFormatting(): void { handleInvalidateFormatting(getPivotGridHost(this)); }


  getFormattingStats(): { constructed: number; hits: number; formatted: number; } { return getFormattingStats(getPivotGridHost(this)); }


  protected statsSig = '';


  protected emitFormattingStats(): void { emitFormattingStats(getPivotGridHost(this)); }


  protected lastStatsComputed = 0;


  /** The formats and rules as plain JSON. */
  getFormatState(): WarPivotGridFormatState { return getFormatState(getPivotGridHost(this)); }


  /** Applies a saved state; invalid states change nothing. */
  setFormatState(state: unknown): WarPivotGridFormatStateResult { return setFormatState(getPivotGridHost(this), state); }


  protected savedFormat = '';


  protected saveFormatState(): void { handleSaveFormatState(getPivotGridHost(this)); }


  /** Restores the state saved through the adapter, if any. */
  async loadFormatState(): Promise<WarPivotGridFormatStateResult | undefined> { return loadFormatState(getPivotGridHost(this)); }


  /** @internal */
  drawn: {
    raw: unknown;
    text: string;
    rowPath: readonly string[];
    colPath: readonly string[];
    vi: number;
    kind: 'value' | 'subtotal' | 'grandTotal';
    state: string;
  }[][] = [];


  /** @internal */
  drawnRows: { path: readonly string[]; kind: string }[] = [];


  /** @internal */
  colPaths = new Map<string, { path: readonly string[]; vi: number }>();


  protected matrix(mode: 'formatted' | 'raw'): (string | number | null)[][] { return handleMatrix(getPivotGridHost(this), mode); }


  protected exportReport(include: boolean): WarPivotGridExportReport { return formatExportReport(getPivotGridHost(this), include); }


  /** Spreadsheet number format code of a value field. */
  protected sheetFormat(vi: number): string { return handleSheetFormat(getPivotGridHost(this), vi); }


  static readonly STATE_SCHEMA_VERSION = STATE_SCHEMA_VERSION;


  static isStateEnvelope(value: unknown): boolean {
    return isStateEnvelope(value);
  }


  protected stateLast: WarPivotGridStatePayload | undefined;


  protected stateInitial: WarPivotGridStatePayload | undefined;


  protected stateExtensions: Record<string, unknown> | undefined;


  protected stateTimerA: ReturnType<typeof setTimeout> | undefined;


  protected statePending = new Set<string>();


  protected stateLabel: string | undefined;


  protected stateBooted = false;


  protected stateHistory = new StateHistory(
    () => this.stateOptions?.history ?? {},
  );


  protected viewList: WarPivotGridView[] = [];


  protected activeViewId: string | undefined;


  protected defaultViewId: string | undefined;


  protected dirtyNow = false;


  protected persistStatus = 'idle';


  /** Value fields whose cells exceeded the safe numeric range, with the cell count. */
  protected precisionIds = new Map<string, number>();


  protected savingNow: Promise<void> | undefined;


  protected urlApplying = false;


  protected tabId = Math.random().toString(36).slice(2);


  protected tabRev = 0;


  protected seenRev = new Map<string, number>();


  protected channel: BroadcastChannel | undefined;


  protected popHandler: (() => void) | undefined;


  /** The persistable state as slices. */
  getStatePayload(): WarPivotGridStatePayload { return getStatePayload(getPivotGridHost(this)); }


  /** The state, bare or in an envelope; `include` / `exclude` pick slices. */
  getState(options: { envelope?: boolean; include?: readonly WarPivotGridStateSlice[]; exclude?: readonly WarPivotGridStateSlice[]; } = {},): WarPivotGridStatePayload | WarPivotGridStateEnvelope { return getState(getPivotGridHost(this), options); }


  validateState(state: unknown): WarPivotGridStateDiagnostic[] { return handleValidateState(getPivotGridHost(this), state); }


  getExpansionState(mode: 'paths' | 'level' | 'all' = this.stateOptions?.persistence ?.expansionMode ?? 'paths',): WarPivotGridExpansionState { return getExpansionState(getPivotGridHost(this), mode); }


  /** Applies an expansion state; paths that no longer exist are reported, never thrown. */
  setExpansionState(state: WarPivotGridExpansionState, diagnostics: WarPivotGridStateDiagnostic[] = [],): WarPivotGridStateDiagnostic[] { return setExpansionState(getPivotGridHost(this), state, diagnostics); }


  setState(input: unknown, options: WarPivotGridSetStateOptions = {},): WarPivotGridSetStateResult { return setState(getPivotGridHost(this), input, options); }


  protected stateSilent = 0;


  protected scheduleState(): void { handleScheduleState(getPivotGridHost(this)); }


  /** Detects a change now and emits `state-changed`; returns whether the state changed. */
  flushState(): boolean { return handleFlushState(getPivotGridHost(this)); }


  protected afterChange(reasons: string[]): void { handleAfterChange(getPivotGridHost(this), reasons); }


  protected emitHistory(): void { emitHistory(getPivotGridHost(this)); }
}
