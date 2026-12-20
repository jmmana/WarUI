import { WarPivotGridTexts, registerLocalePack, type WarPivotGridDateGrouping, type WarPivotGridLocaleExport } from './pivot-i18n.js';
import type { WarPivotGridFieldFilter } from './pivot-layout-ui.js';
import { WarPivotGridA11yController, type WarPivotGridA11yHost } from './pivot-a11-dom.js';
import { PivotFilterModel } from './pivot-filter-model.js';
import { PivotEngine, type PivotAxisNode } from './pivot-engine.js';
import { PivotLoader, PivotStream, PivotProviderSession, PivotWorkerClient, type WarPivotGridCubeField } from './pivot-sources.js';
import type { WarPivotGridRecord } from './pivot-schema.js';
import type { PropertyValues, TemplateResult } from 'lit';
import { handleWillUpdate } from './pivot-grid-lifecycle.js';
import { getPivotGridHost } from './pivot-grid-host.js';
import { handleHostKey, getShortcuts, handleRemapShortcut } from './pivot-grid-keyboard.js';
import { handleA11yRows, handleA11yHost, handleA11yRowCount, handleA11yText, handleAuditContrast, handleRunA11yAudit, getAriaSnapshot, getCellHeaders, focusCellA11y, handleAnnounceMessage, handleA11yCalcStart, handleA11yCalcEnd, handleA11yCalcFail } from './pivot-grid-accessibility.js';
import { registerA11yLocale, type WarPivotGridContrastPair, type WarPivotGridContrastIssue, type WarPivotGridA11yViolation, type WarPivotGridAriaSnapshot, type WarPivotGridCellHeaders, type WarPivotGridNavPos } from './pivot-a11.js';
import { openCellMenu } from './pivot-grid-menus.js';
import { openFilter } from './pivot-grid-filter-popup.js';
import { handleI18nTexts, getLocalizedText, getMissingKeys, handleSwitchLocale, formatLocaleValue, getDateGroupLabel, getLocaleExportDefaults, formatToLocaleCsvLine } from './pivot-grid-locale.js';
import { handleSortMemberLabels } from './pivot-grid-sorting.js';
import { handleIsolateMember, handleMatchesMember } from './pivot-grid-members.js';
import { getFocusedCell } from './pivot-grid-cell-lookup.js';
import { handleScrollCellIntoView } from './pivot-grid-saved-views.js';
import { handleReorderField } from './pivot-grid-layout.js';
import type { WarPivotGridCellRenderContext } from './pivot-grid-render-types.js';
import { ChartBinding } from './pivot-chart.js';
import type { TableView } from './pivot-grid-table-view.js';
import type { RowItem } from './pivot-grid-row-columns.js';
import { evaluateRules } from './pivot-rules.js';
import { PivotGridLayoutProps } from './pivot-grid-props-layout.js';

/** Holds the accessibility, locale and i18n behavior of the pivot grid. */
export abstract class PivotGridLocaleBase extends PivotGridLayoutProps {
  protected abstract rendered: Map<string, WarPivotGridCellRenderContext>;
  protected abstract onHistoryKey: (e: KeyboardEvent) => void;
  protected abstract makeFilterModel(): PivotFilterModel;
  abstract unbindChart(binding?: ChartBinding): void;
  protected abstract teardownState(): void;
  protected abstract stateTimer: ReturnType<typeof setTimeout> | undefined;
  protected abstract safeDestroy(c: WarPivotGridCellRenderContext): void;
  protected abstract renderColumnHeader(view: TableView, d: number, i: number, j: number): TemplateResult;
  protected abstract renderBodyRow(view: TableView, r: RowItem, ri: number, run: ReturnType<typeof evaluateRules> | undefined, live: Map<string, WarPivotGridCellRenderContext>): TemplateResult;
  protected abstract renderScroller(view: TableView, headRows: TemplateResult[], run: ReturnType<typeof evaluateRules> | undefined, live: Map<string, WarPivotGridCellRenderContext>, sized: string | undefined): TemplateResult;
  protected abstract renderCornerCells(view: TableView): TemplateResult;

  protected eventLog: { name: string; detail: unknown; at: number }[] = [];


  protected eventLogStop: (() => void) | undefined;


  protected tokenOverrides = new Map<string, string>();


  protected themeTokenNames: string[] = [];


  protected hookClasses = new Set<string>();


  protected readonly texts = new WarPivotGridTexts({ locale: 'en' });


  /** @internal */
  readonly fieldFilters = new Map<string, WarPivotGridFieldFilter>();


  protected a11yDepth = 1;


  protected readonly a11yCtl = new WarPivotGridA11yController(this.a11yHost());


  protected readonly filterModel: PivotFilterModel = this.makeFilterModel();


  protected engine: PivotEngine | undefined;


  protected lastData: unknown;


  protected lastSource: unknown;


  protected engineKey = '';


  protected calcSig = '';


  protected overrides: Record<'rows' | 'columns', Map<string, boolean>> = {
    rows: new Map(),
    columns: new Map(),
  };


  protected loader: PivotLoader | undefined;


  protected stream: PivotStream | undefined;


  protected unsubscribeStream: (() => void) | undefined;


  protected session: PivotProviderSession | undefined;


  protected workerClient: PivotWorkerClient | undefined;


  protected seq = 0;


  protected provided: readonly WarPivotGridRecord[] = [];


  /** @internal */
  cubeFieldList: WarPivotGridCubeField[] = [];


  protected activeCube: string | undefined;


  protected override willUpdate(changed: PropertyValues): void { handleWillUpdate(getPivotGridHost(this), changed); }


  protected readonly onHostKey = (event: KeyboardEvent): void => handleHostKey(getPivotGridHost(this), event);


  /** Rows as the accessibility tree sees them: a subtotal is a Total row only at the bottom. */
  protected a11yRows(): { kind: 'leaf' | 'subtotal' | 'grand'; node: PivotAxisNode; expanded: boolean; loading: boolean; }[] { return handleA11yRows(getPivotGridHost(this)); }


  protected a11yHost(): WarPivotGridA11yHost { return handleA11yHost(getPivotGridHost(this)); }


  /** @internal */
  a11yRowCount(): number { return handleA11yRowCount(getPivotGridHost(this)); }


  /** @internal */
  a11yText(key: string, params?: Record<string, string | number>): string { return handleA11yText(getPivotGridHost(this), key, params); }


  /** Registers a bundle of accessibility strings for a locale. */
  static registerLocale(
    code: string,
    bundle: Partial<Record<string, string>>,
  ): void {
    registerA11yLocale(code, bundle);
  }


  /** The active keyboard bindings, grouped by area (live configuration). */
  getShortcuts(): Record< string, { action: string; key: string; area: string }[] > { return getShortcuts(getPivotGridHost(this)); }


  /** Remaps an action; returns an error text when it conflicts or is a bare character key. */
  remapShortcut(action: string, key: string): string | undefined { return handleRemapShortcut(getPivotGridHost(this), action, key); }


  /** Opens the context menu at a logical cell (0-based) with the built-in actions. */
  openCellMenu(row: number, col: number): boolean { return openCellMenu(getPivotGridHost(this), row, col); }


  /** Lists contrast failures of the built-in token pairs and of the given extra pairs. */
  auditContrast(extra: readonly WarPivotGridContrastPair[] = [],): WarPivotGridContrastIssue[] { return handleAuditContrast(getPivotGridHost(this), extra); }


  /** Runs the custom pivot accessibility rules; no network, no telemetry. */
  runA11yAudit(): WarPivotGridA11yViolation[] { return handleRunA11yAudit(getPivotGridHost(this)); }


  /** Opens the member filter of a field (dialog with focus on the search box). */
  openFilter(field: string): void { openFilter(getPivotGridHost(this), field); }


  protected i18nTexts(): WarPivotGridTexts { return handleI18nTexts(getPivotGridHost(this)); }


  /** A UI string of the active locale pack, with ICU-style parameters. */
  getLocalizedText(key: string, params?: Record<string, string | number>,): string { return getLocalizedText(getPivotGridHost(this), key, params); }


  /** Keys that were asked for and are missing from every pack. */
  getMissingKeys(): string[] { return getMissingKeys(getPivotGridHost(this)); }


  /** Registers a locale pack for every grid. */
  static registerLocalePack(
    code: string,
    pack: Partial<Record<string, string>>,
  ): void {
    registerLocalePack(code, pack);
  }


  /**
   * Switches the locale without losing state; loads the pack first when a
   * localeLoader is set. Returns false when a before-locale-change handler cancelled it.
   */
  async switchLocale(code: string): Promise<boolean> { return handleSwitchLocale(getPivotGridHost(this), code); }


  /** Formats a measure value with the locale and the measure format options. */
  formatLocaleValue(value: number | null | undefined, measureId?: string,): string { return formatLocaleValue(getPivotGridHost(this), value, measureId); }


  /** Locale label of a date group. */
  getDateGroupLabel(date: Date, grouping: WarPivotGridDateGrouping): string { return getDateGroupLabel(getPivotGridHost(this), date, grouping); }


  /** Member labels in the collation order of the locale. */
  sortMemberLabels(labels: readonly string[], direction: 'asc' | 'desc' = 'asc',): string[] { return handleSortMemberLabels(getPivotGridHost(this), labels, direction); }


  /** Member text isolated for mixed-direction content. */
  isolateMember(text: string): string { return handleIsolateMember(getPivotGridHost(this), text); }


  /** Locale-aware match of a member label against a search query. */
  matchesMember(label: string, query: string): boolean { return handleMatchesMember(getPivotGridHost(this), label, query); }


  /** CSV delimiter, BOM and sheet direction that match the locale. */
  getLocaleExportDefaults(): WarPivotGridLocaleExport { return getLocaleExportDefaults(getPivotGridHost(this)); }


  /** A CSV line using the locale delimiter. */
  toLocaleCsvLine(fields: readonly string[]): string { return formatToLocaleCsvLine(getPivotGridHost(this), fields); }


  /** Root ARIA attributes and the rendered row window, for inspection. */
  getAriaSnapshot(): WarPivotGridAriaSnapshot { return getAriaSnapshot(getPivotGridHost(this)); }


  /** The ordered row and column header texts that name a logical cell (0-based). */
  getCellHeaders(row: number, col: number): WarPivotGridCellHeaders { return getCellHeaders(getPivotGridHost(this), row, col); }


  /** The cell holding the roving tab stop, in 0-based logical coordinates. */
  getFocusedCell(): WarPivotGridNavPos | undefined { return getFocusedCell(getPivotGridHost(this)); }


  /** Moves keyboard focus to a logical cell (0-based, header rows included). */
  focusCellA11y(row: number, col: number): void { focusCellA11y(getPivotGridHost(this), row, col); }


  /** Scrolls a logical cell fully into view below sticky headers. */
  scrollCellIntoView(row: number, col: number): void { handleScrollCellIntoView(getPivotGridHost(this), row, col); }


  protected lazyLoading = new Set<string>();


  /** @internal */
  announceMessage(message: string, politeness: 'polite' | 'assertive' = 'polite',): void { handleAnnounceMessage(getPivotGridHost(this), message, politeness); }


  protected calcStartedAt = 0;


  protected a11yCalcStart(): void { handleA11yCalcStart(getPivotGridHost(this)); }


  protected a11yCalcEnd(): void { handleA11yCalcEnd(getPivotGridHost(this)); }


  protected a11yCalcFail(error: unknown): void { handleA11yCalcFail(getPivotGridHost(this), error); }


  /** Moves a field to a position inside its current area. */
  reorderField(id: string, index: number): boolean { return handleReorderField(getPivotGridHost(this), id, index); }
}
