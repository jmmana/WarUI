import { html, type PropertyValues } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { en } from '@warlockcode/warui-core/i18n/messages/spreadsheet';
import {
  cellKey,
  parseAddress,
  parseRect,
} from '@warlockcode/warui-core/spreadsheet/address';
import { setCell, withContent } from '@warlockcode/warui-core/spreadsheet/editing';
import { parseEntry } from '@warlockcode/warui-core/spreadsheet/input';
import { defineFeatures, loadFeature } from '../../base/features.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { renderFormulaBar, renderStatus, renderTabs } from './spreadsheet-bar.js';
import { cellId, px, renderCells } from './spreadsheet-cells.js';
import { copy, paste } from './spreadsheet-clipboard.js';
import { runSheetCommand, runRowCommand, type RowCommand } from './spreadsheet-commands.js';
import { renderEditor, startEdit } from './spreadsheet-editor.js';
import { exportFile, importFile } from './spreadsheet-files.js';
import { gridKey } from './spreadsheet-keys.js';
import { columnHeaderHeight, rowHeaderWidth } from './spreadsheet-layout.js';
import * as pointer from './spreadsheet-pointer.js';
import { SpreadsheetSession } from './spreadsheet-session.js';
import { spreadsheetStyles } from './spreadsheet-styles.js';
import { renderToolbar } from './spreadsheet-toolbar.js';
import type {
  WarCellValue,
  WarSpreadsheetChangeDetail,
  WarSpreadsheetSelectionDetail,
  WarWorkbook,
} from './spreadsheet-types.js';
import { SpreadsheetUi } from './spreadsheet-ui.js';
import type * as formula from './features/formula.js';
import type * as rules from './features/rules.js';

registerMessages('spreadsheet', 'en', en);

export type * from './spreadsheet-types.js';

/** A command on the selected rows or columns. */
export type WarSpreadsheetCommand = RowCommand;

/**
 * A spreadsheet to review, correct and calculate tables: sheets, formulas,
 * formats, validation, sort and filter, and CSV and XLSX files. The value is
 * plain JSON. Spanish texts: `@warlockcode/warui/locales/es`.
 * @tag war-spreadsheet
 *
 * @slot comment - The comment of the active cell; defaults to its `note` text.
 * @csspart toolbar - The toolbar.
 * @csspart button - A button.
 * @csspart formula-bar - Name box and formula bar.
 * @csspart grid - The scrolling grid.
 * @csspart cell - A cell (also `active-cell`).
 * @csspart column-header - A column letter.
 * @csspart row-header - A row number.
 * @csspart editor - The in-cell editor.
 * @csspart comment - The box around the comment slot.
 * @csspart panel - Find, filter, format and rules panel.
 * @csspart tabs - The sheet tab bar.
 * @csspart tab - One sheet tab.
 * @csspart status - Messages and selection totals.
 * @fires {CustomEvent<WarSpreadsheetChangeDetail>} war-change - Cancelable; the workbook changed. Canceling puts it back (undo and redo cannot be canceled).
 * @fires {CustomEvent<WarSpreadsheetSelectionDetail>} war-selection-change - The active cell or the selected block changed.
 */
export class WarSpreadsheet extends WarElement {
  static override styles = [WarElement.styles, ...spreadsheetStyles];
  static readonly formAssociated = true;

  static override features = defineFeatures({
    formula: { props: {}, load: () => import('./features/formula.js') },
    rules: { props: {}, load: () => import('./features/rules.js') },
    tools: { props: {}, load: () => import('./features/tools.js') },
    files: { props: {}, load: () => import('./features/files.js') },
  });

  static override properties = {
    value: { attribute: false },
    name: { type: String, reflect: true },
    label: { type: String },
    readonly: { type: Boolean, reflect: true },
    currency: { type: String },
    hideToolbar: { type: Boolean, attribute: 'hide-toolbar' },
    hideFormulaBar: { type: Boolean, attribute: 'hide-formula-bar' },
    hideTabs: { type: Boolean, attribute: 'hide-tabs' },
    fileName: { type: String, attribute: 'file-name' },
    maxFileBytes: { type: Number, attribute: 'max-file-bytes' },
    maxFileCells: { type: Number, attribute: 'max-file-cells' },
  };

  /** Name of the form field; the workbook is submitted as JSON. */
  declare name: string;
  /** Accessible name of the grid. */
  declare label: string;
  declare readonly: boolean;
  /** ISO 4217 code of the currency format. */
  declare currency: string;
  declare hideToolbar: boolean;
  declare hideFormulaBar: boolean;
  declare hideTabs: boolean;
  /** Name of exported files, without extension. */
  declare fileName: string;
  /** Largest file accepted by an import. */
  declare maxFileBytes: number;
  /** Largest used area (rows times columns) accepted by an import. */
  declare maxFileCells: number;

  readonly #internals = this.attachInternals?.();
  readonly #session = new SpreadsheetSession({
    accept: (detail) => this.#accept(detail),
    changed: () => this.requestUpdate(),
    needEngine: () => void this.#loadEngine(),
  });
  readonly #ui = new SpreadsheetUi(this, this.#session);
  #initial: WarWorkbook | null = null;
  /** The detail of the last accepted or running `war-change`. */
  #emitted?: WarSpreadsheetChangeDetail;
  #emittedRead = false;
  #selection = '';
  #filterKey: unknown;
  #resize?: ResizeObserver;

  constructor() {
    super();
    this.name = '';
    this.label = '';
    this.readonly = false;
    this.currency = 'USD';
    this.hideToolbar = false;
    this.hideFormulaBar = false;
    this.hideTabs = false;
    this.fileName = '';
    this.maxFileBytes = 10_000_000;
    this.maxFileCells = 1_000_000;
  }

  /** The workbook as plain JSON. Assigning it replaces the content and clears the history. */
  get value(): WarWorkbook {
    return this.#session.toJSON();
  }

  set value(next: WarWorkbook | null | undefined) {
    // Handing back the value of the last change keeps the history.
    if (next && this.#emittedRead && next === this.#emitted?.value) return;
    this.#initial = next ?? null;
    this.#emitted = undefined;
    this.#emittedRead = false;
    this.#ui.editor = undefined;
    this.#ui.filtered = [];
    this.#filterKey = undefined;
    this.#session.load(next);
    this.#submit();
    this.requestUpdate('value');
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#resize?.disconnect();
    this.#resize = undefined;
  }

  /** Puts back the last assigned value when the form is reset. */
  formResetCallback(): void {
    this.value = this.#initial;
  }

  /** The computed value, formula and shown text of a cell such as `B3`. */
  getCell(
    address: string,
    sheetName?: string,
  ): { value: WarCellValue | null; formula?: string; text: string } | undefined {
    const at = parseAddress(address);
    const sheet = this.#sheet(sheetName);
    if (!at || !sheet) return undefined;
    const result = this.#session.value(at.row, at.column, sheet);
    const formula = sheet.cells.get(cellKey(at.row, at.column))?.f;
    return {
      value: result instanceof Error ? (result as { code?: string }).code! : result,
      ...(formula !== undefined && { formula }),
      text: this.#session.text(at.row, at.column, sheet),
    };
  }

  /** Writes a cell as if `input` were typed; a number or boolean is stored as is. */
  setCell(
    address: string,
    input: WarCellValue | null,
    sheetName?: string,
  ): boolean {
    const at = parseAddress(address);
    const sheet = this.#sheet(sheetName);
    if (!at || !sheet) return false;
    const old = sheet.cells.get(cellKey(at.row, at.column));
    const next =
      typeof input === 'string'
        ? parseEntry(input, this.#session.format, old?.s)
        : { v: input ?? undefined };
    return this.#session.commit(
      [setCell(sheet, at.row, at.column, withContent(old, next))],
      'edit',
    );
  }

  /** Selects a block such as `B3:D9` on the current sheet and scrolls to it. */
  select(range: string): void {
    const rect = parseRect(range);
    if (!rect) return;
    this.#session.selectRect(rect);
    this.#ui.reveal(this.#session.selection.active);
  }

  /** Shows the sheet with this name. */
  showSheet(name: string): void {
    const at = this.#session.book.sheets.findIndex((s) => s.name === name);
    if (at >= 0) this.#session.showSheet(at);
  }

  undo(): boolean {
    return !this.readonly && this.#session.undo();
  }

  redo(): boolean {
    return !this.readonly && this.#session.redo();
  }

  /** Inserts, deletes, hides or sorts around the selection, or freezes panes. */
  runCommand(command: WarSpreadsheetCommand): Promise<boolean> {
    return runRowCommand(this.#ui, command);
  }

  addSheet(name?: string): Promise<boolean> {
    return runSheetCommand(this.#ui, 'add', undefined, name);
  }

  removeSheet(name: string): Promise<boolean> {
    const sheet = this.#sheet(name);
    return sheet ? runSheetCommand(this.#ui, 'remove', sheet) : Promise.resolve(false);
  }

  renameSheet(name: string, next: string): Promise<boolean> {
    const sheet = this.#sheet(name);
    return sheet ? runSheetCommand(this.#ui, 'rename', sheet, next) : Promise.resolve(false);
  }

  /** Replaces the workbook with a CSV or XLSX file, within the file limits. */
  importFile(file: File): Promise<boolean> {
    return importFile(this.#ui, file);
  }

  /** The current sheet as CSV. */
  exportCsv(): Promise<Blob | undefined> {
    return exportFile(this.#ui, 'csv');
  }

  /** The workbook as XLSX. */
  exportXlsx(): Promise<Blob | undefined> {
    return exportFile(this.#ui, 'xlsx');
  }

  #sheet(name?: string) {
    return name === undefined
      ? this.#session.sheet
      : this.#session.book.sheets.find((s) => s.name === name);
  }

  #accept(detail: WarSpreadsheetChangeDetail): boolean {
    // Notes whether the application reads the value, so nothing is built for nothing.
    this.#emittedRead = false;
    const read = () => {
      this.#emittedRead = true;
      return detail.value;
    };
    const sent: WarSpreadsheetChangeDetail = {
      reason: detail.reason,
      get changes() {
        return detail.changes;
      },
      get value() {
        return read();
      },
    };
    this.#emitted = detail;
    const accepted = this.emit('change', sent, {
      cancelable: detail.reason !== 'undo' && detail.reason !== 'redo',
    });
    if (accepted) this.#submit();
    else this.#emitted = undefined;
    return accepted;
  }

  #submit(): void {
    if (!this.name || !this.#internals?.setFormValue) return;
    queueMicrotask(() =>
      this.#internals!.setFormValue(JSON.stringify(this.#session.toJSON())),
    );
  }

  async #loadEngine(): Promise<void> {
    const module = await loadFeature<typeof formula>(this, 'formula');
    if (!module) return this.#ui.say(this.#ui.text('loadError'));
    if (this.#session.engine) return;
    this.#session.attachEngine(
      module.createCalculationEngine(() => this.#session.book),
    );
    this.#submit();
  }

  /** Rules and filters load their code when the sheet has them. */
  #loadForSheet(): void {
    const { meta } = this.#session.sheet;
    const ui = this.#ui;
    if (!ui.rules && (meta.conditionalFormats.length || meta.validations.length))
      void loadFeature<typeof rules>(this, 'rules').then((module) => {
        ui.rules = module;
        this.requestUpdate();
      });
    if (meta.filter && !ui.tools) void ui.loadTools().then(() => this.requestUpdate());
    if (this.#filterKey === (meta.filter ?? null) || (meta.filter && !ui.tools)) return;
    this.#filterKey = meta.filter ?? null;
    ui.filtered = [];
    if (meta.filter) ui.tools!.applyFilters(ui);
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    const locale = resolveLocale(
      WarUIConfig.get().locale,
      closestAttribute(this, 'lang'),
    );
    this.#ui.language = locale;
    this.#session.format = { locale, currency: this.currency };
    this.#loadForSheet();
    if (this.readonly) this.#ui.editor = undefined;
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.#watchSize();
    const detail: WarSpreadsheetSelectionDetail = this.#session.describeSelection();
    const key = `${detail.sheet}!${detail.range}!${detail.cell}`;
    if (key === this.#selection) return;
    const first = !this.#selection;
    this.#selection = key;
    if (!first) this.emit('selection-change', detail);
  }

  /** Measures the grid, which decides how many cells are drawn. */
  #watchSize(): void {
    if (this.#resize || typeof ResizeObserver !== 'function') return;
    const grid = this.#ui.grid;
    if (!grid) return;
    this.#resize = new ResizeObserver(() => {
      const ui = this.#ui;
      if (grid.clientWidth === ui.width && grid.clientHeight === ui.height) return;
      ui.width = grid.clientWidth;
      ui.height = grid.clientHeight;
      this.requestUpdate();
    });
    this.#resize.observe(grid);
  }

  #scroll(event: Event): void {
    const grid = event.currentTarget as HTMLElement;
    this.#ui.scrollTop = grid.scrollTop;
    this.#ui.scrollLeft = Math.abs(grid.scrollLeft);
    this.requestUpdate();
  }

  #renderGrid() {
    const ui = this.#ui;
    const { rows, columns } = ui.layout;
    const { active } = this.#session.selection;
    return html`<div class="body">
      <div
        class="scroller"
        part="grid"
        role="grid"
        tabindex="0"
        aria-label=${this.label || this.#session.sheet.name}
        aria-rowcount=${rows.count + 1}
        aria-colcount=${columns.count + 1}
        aria-multiselectable="true"
        aria-readonly=${this.readonly ? 'true' : 'false'}
        aria-activedescendant=${cellId(active.row, active.column)}
        @scroll=${this.#scroll}
        @keydown=${(e: KeyboardEvent) => gridKey(ui, e)}
        @copy=${(e: ClipboardEvent) => copy(ui, e, false)}
        @cut=${(e: ClipboardEvent) => copy(ui, e, true)}
        @paste=${(e: ClipboardEvent) => paste(ui, e)}
        @pointerdown=${(e: PointerEvent) => pointer.pointerDown(ui, e)}
        @pointermove=${(e: PointerEvent) => pointer.pointerMove(ui, e)}
        @pointerup=${(e: PointerEvent) => pointer.pointerUp(ui, e)}
        @pointercancel=${(e: PointerEvent) => pointer.pointerUp(ui, e)}
        @click=${(e: PointerEvent) => pointer.tap(ui, e)}
        @dblclick=${(e: MouseEvent) => pointer.doubleClick(ui, e)}
      >
        <div
          role="presentation"
          style=${styleMap({
            'inline-size': px(columns.total + rowHeaderWidth),
            'block-size': px(rows.total + columnHeaderHeight),
          })}
        >
          <div
            class="stage"
            role="presentation"
            style=${styleMap({ 'inline-size': px(ui.width), 'block-size': px(ui.height) })}
          >
            ${renderCells(ui, renderEditor(ui))}
          </div>
        </div>
      </div>
      ${ui.tools?.renderTool(ui) ?? ''}
    </div>`;
  }

  override render() {
    const ui = this.#ui;
    return html`${this.hideToolbar ? '' : renderToolbar(ui)}
      ${this.hideFormulaBar ? '' : renderFormulaBar(ui)} ${this.#renderGrid()}
      ${this.hideTabs ? '' : renderTabs(ui)} ${renderStatus(ui)}`;
  }

  /** Starts editing the active cell. */
  edit(): void {
    startEdit(this.#ui);
  }
}

defineWarElement('spreadsheet', WarSpreadsheet);

declare global {
  interface HTMLElementTagNameMap {
    'war-spreadsheet': WarSpreadsheet;
  }
}
