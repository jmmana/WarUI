import { pivotEventNames, type WarPivotGridDiagnostic, type WarPivotGridFramework, type WarPivotGridLicenseInfo } from './pivot-dev.js';
import { handleStartEventLog, getEventLog, handleStopEventLog, getHandle, formatToSnapshot, formatToStaticHtml, getApiReference, handleCallApi, handleDiagnose, formatExportBugReport, getLicenseInfo, handleVerifyNoTelemetry } from './pivot-grid-diagnostics.js';
import { getPivotGridHost } from './pivot-grid-host.js';
import { formatExportCode } from './pivot-grid-export-formats.js';
import { defineTheme, type WarPivotGridDensity, type WarPivotGridStyleAudit } from './pivot-theme.js';
import { setTheme, setToken, handleResetTokens, getResolvedTokens, getStylingContract, getDensity, handleAuditStyles, formatExportDesignTokens } from './pivot-grid-theme.js';
import { setLocale } from './pivot-grid-locale.js';
import { formatFor, formatValue, handleFmt, handleFullText, isAccountingNegative } from './pivot-grid-value-formatting.js';
import type { WarPivotGridCellKind, WarPivotGridCellContext, WarPivotGridNumberFormat } from './pivot-format.js';
import type { WarPivotGridCellRenderContext } from './pivot-grid-render-types.js';
import { type PivotCellEffects, type WarPivotGridRuleStatus, evaluateRules } from './pivot-rules.js';
import { computeEffects, getRuleStatus, handleReorderRules, handlePaintRules, handlePatternClass, handleCellClasses } from './pivot-grid-conditional-formatting.js';
import type { RowItem, Col } from './pivot-grid-row-columns.js';
import type { WarPivotGridResult } from './pivot-engine.js';
import { handleCellBody, handleSettleCells, handleSafeDestroy } from './pivot-grid-cell-rendering.js';
import { handleAnnounce } from './pivot-grid-accessibility.js';
import { handleCellContext, formatDescribeCell } from './pivot-grid-cell-lookup.js';
import { render } from './pivot-grid-render.js';
import type { TemplateResult } from 'lit';
import { handleFirstUpdated } from './pivot-grid-lifecycle.js';
import type { WarPivotGridMemberAxis } from './pivot-grid-state-types.js';
import { handleHeaderMenu } from './pivot-grid-menus.js';
import type { WarPivotGridWindow } from './pivot-perf.js';
import { PivotFilterModel } from './pivot-filter-model.js';
import { ChartBinding } from './pivot-chart.js';
import type { TableView } from './pivot-grid-table-view.js';
import { PivotGridFilteringBase } from './pivot-grid-base-filtering.js';

/** Holds the diagnostics, theme, number format and rule painting behavior of the pivot grid. */
export abstract class PivotGridThemeBase extends PivotGridFilteringBase {
  /** Every event name the grid emits (with the war- prefix). */
  static getEventCatalogue(): string[] {
    return pivotEventNames.map((n) => `war-${n}`);
  }


  /** Starts recording every grid event; returns the number of listened events. */
  startEventLog(): number { return handleStartEventLog(getPivotGridHost(this)); }


  getEventLog(): readonly { name: string; detail: unknown; at: number }[] { return getEventLog(getPivotGridHost(this)); }


  stopEventLog(): void { handleStopEventLog(getPivotGridHost(this)); }


  /** A plain object with the main imperative methods bound to this grid. */
  getHandle() { return getHandle(getPivotGridHost(this)); }


  /** The drawn table as stable text, for snapshot tests. */
  toSnapshot(): string { return formatToSnapshot(getPivotGridHost(this)); }


  /** Server-safe markup of the drawn table with no handlers or state. */
  toStaticHtml(): string { return formatToStaticHtml(getPivotGridHost(this)); }


  /** Public properties and methods, for the generated API reference. */
  getApiReference(): { properties: string[]; methods: string[]; events: string[]; } { return getApiReference(getPivotGridHost(this)); }


  /** Calls a public method by name: the try-it box of the API reference. */
  callApi(name: string, ...args: unknown[]): unknown { return handleCallApi(getPivotGridHost(this), name, ...args); }


  /** Configuration warnings with actionable text. */
  diagnose(): WarPivotGridDiagnostic[] { return handleDiagnose(getPivotGridHost(this)); }


  /** Config, environment and a redacted data sample, as JSON-safe data. */
  exportBugReport(options: { redact?: boolean; sample?: number } = {}) { return formatExportBugReport(getPivotGridHost(this), options); }


  /** The code that recreates this configuration in a framework. */
  exportCode(framework: WarPivotGridFramework = 'web-component'): string { return formatExportCode(getPivotGridHost(this), framework); }


  getLicenseInfo(): WarPivotGridLicenseInfo { return getLicenseInfo(); }


  /** Re-renders while watching the network: returns the requests seen (always 0). */
  async verifyNoTelemetry(): Promise<{ requests: number }> { return handleVerifyNoTelemetry(getPivotGridHost(this)); }


  /** Registers a custom theme over a base theme for every grid. */
  static defineTheme(
    name: string,
    tokens: Record<string, string>,
    base: 'light' | 'dark' | 'high-contrast' = 'light',
  ): { name: string; tokens: Record<string, string>; unknown: string[] } {
    return defineTheme(name, tokens, base);
  }


  /** Switches the theme at runtime; state is kept. Returns the effective theme. */
  setTheme(name: string): string { return setTheme(getPivotGridHost(this), name); }


  /** Sets one design token on this instance only. */
  setToken(name: string, value: string): boolean { return setToken(getPivotGridHost(this), name, value); }


  /** Removes instance token overrides (all, or one). */
  resetTokens(name?: string): void { handleResetTokens(getPivotGridHost(this), name); }


  /** Every public token with its instance value (override, computed or the declared default). */
  getResolvedTokens(): Record<string, string> { return getResolvedTokens(getPivotGridHost(this)); }


  /** The documented part names and the ones present in the rendered grid. */
  getStylingContract(): { documented: string[]; present: string[]; layer: string; } { return getStylingContract(getPivotGridHost(this)); }


  /** Density in effect with its minimum row height. */
  getDensity(): { density: WarPivotGridDensity; minRowHeight: number } { return getDensity(getPivotGridHost(this)); }


  /** CSP audit of the rendered tree: no inline style attributes, no style elements. */
  auditStyles(): WarPivotGridStyleAudit { return handleAuditStyles(getPivotGridHost(this)); }


  /** DTCG design tokens with this instance's values. */
  exportDesignTokens() { return formatExportDesignTokens(getPivotGridHost(this)); }


  /** Switches the grid locale and reports the change once. */
  setLocale(locale: string | undefined): void { setLocale(getPivotGridHost(this), locale); }


  /** The format a cell of this kind uses: override, total, field, default. */
  protected formatFor(vi: number, kind: WarPivotGridCellKind, ctx?: WarPivotGridCellContext,): WarPivotGridNumberFormat | undefined { return formatFor(getPivotGridHost(this), vi, kind, ctx); }


  /** Formats a raw value exactly as the cell of that value field renders it. */
  formatValue(fieldId: string, raw: unknown, kind: WarPivotGridCellKind = 'value',): string { return formatValue(getPivotGridHost(this), fieldId, raw, kind); }


  protected fmt(v: unknown, vi = 0, kind: WarPivotGridCellKind = 'value', ctx?: WarPivotGridCellContext, state?: string,): string { return handleFmt(getPivotGridHost(this), v, vi, kind, ctx, state); }


  /** The full value of a compact cell, for its tooltip. */
  protected fullText(v: unknown, vi: number, kind: WarPivotGridCellKind,): string | undefined { return handleFullText(getPivotGridHost(this), v, vi, kind); }


  protected isAccountingNegative(v: unknown, vi: number, kind: WarPivotGridCellKind, ctx: WarPivotGridCellContext,): boolean { return isAccountingNegative(getPivotGridHost(this), v, vi, kind, ctx); }


  protected rendered = new Map<string, WarPivotGridCellRenderContext>();


  protected effectsNow = new Map<string, PivotCellEffects>();


  protected ruleStatus: WarPivotGridRuleStatus[] = [];


  protected ruleSig = '';


  protected readonly statsCache = new Map();


  /** Rule outcome of every drawn cell; `undefined` without rules. */
  protected computeEffects(rows: readonly RowItem[], cols: readonly Col[], result: WarPivotGridResult,): ReturnType<typeof evaluateRules> | undefined { return computeEffects(getPivotGridHost(this), rows, cols, result); }


  /** Per rule: whether it is active in this layout and how many cells it hit. */
  getRuleStatus(): readonly WarPivotGridRuleStatus[] { return getRuleStatus(getPivotGridHost(this)); }


  /** Moves the rules with these ids to the front, in this order. */
  reorderRules(ids: readonly string[]): void { handleReorderRules(getPivotGridHost(this), ids); }


  /** Content of one value cell: renderer output, icon, bar or text. */
  protected cellBody(text: string, ctx: WarPivotGridCellContext, fx: PivotCellEffects | undefined, live: Map<string, WarPivotGridCellRenderContext>, key: string, state: string,): unknown { return handleCellBody(getPivotGridHost(this), text, ctx, fx, live, key, state); }


  /** Calls the destroy hook of cells that are gone. */
  protected settleCells(live: Map<string, WarPivotGridCellRenderContext>,): string { return handleSettleCells(getPivotGridHost(this), live); }


  protected safeDestroy(c: WarPivotGridCellRenderContext): void { handleSafeDestroy(getPivotGridHost(this), c); }


  /** Writes rule colours as CSS properties; templates carry no inline styles. */
  protected paintRules(): void { handlePaintRules(getPivotGridHost(this)); }


  protected patternClass(fx: PivotCellEffects | undefined): string { return handlePatternClass(getPivotGridHost(this), fx); }


  protected announce(fx: PivotCellEffects | undefined): string { return handleAnnounce(getPivotGridHost(this), fx); }


  protected cellContext(v: unknown, vi: number, kind: WarPivotGridCellKind, rowPath: readonly string[], columnPath: readonly string[],): WarPivotGridCellContext { return handleCellContext(getPivotGridHost(this), v, vi, kind, rowPath, columnPath); }


  protected cellClasses(kind: WarPivotGridCellKind, state: string, vi: number,): string { return handleCellClasses(getPivotGridHost(this), kind, state, vi); }


  protected describeCell(result: WarPivotGridResult, r: RowItem, c: Col, vi: number,): string { return formatDescribeCell(getPivotGridHost(this), result, r, c, vi); }


  protected override render(): TemplateResult { return render(getPivotGridHost(this)); }


  protected override firstUpdated(): void { handleFirstUpdated(getPivotGridHost(this)); }


  protected headerMenu(e: Event, id: string | undefined, axis?: WarPivotGridMemberAxis, level?: number,): void { handleHeaderMenu(getPivotGridHost(this), e, id, axis, level); }


  /** @internal */
  rowBase = 0;


  protected lastWin: {
    r: WarPivotGridWindow;
    c: WarPivotGridWindow;
    topPx: number;
    bottomPx: number;
    leftPx: number;
    rightPx: number;
  } = {
    r: { first: 0, last: -1 },
    c: { first: 0, last: -1 },
    topPx: 0,
    bottomPx: 0,
    leftPx: 0,
    rightPx: 0,
  };


  protected scrollTopV = 0;


  protected scrollLeftV = 0;


  protected scrollDir: 1 | -1 | 0 = 0;


  protected dirTimer: ReturnType<typeof setTimeout> | undefined;


  protected scrollRaf: ReturnType<typeof setTimeout> | undefined;


  protected lastScrollAt = 0;


  protected lastScrollTop = 0;


  protected viewportSig = '';


  protected measuredRows = new Map<string, number>();
}
