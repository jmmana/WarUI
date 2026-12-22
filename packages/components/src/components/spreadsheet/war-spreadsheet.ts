import { html, type PropertyValues } from 'lit';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { en } from '@warlockcode/warui-core/i18n/messages/spreadsheet';
import { parseRect } from '@warlockcode/warui-core/spreadsheet/address';
import { defineFeatures } from '../../base/features.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  renderFormulaBar,
  renderStatus,
  renderTabs,
} from './spreadsheet-bar.js';
import {
  getCellContent,
  getSheetByName,
  setCellContent,
} from './spreadsheet-cell-access.js';
import {
  handleSheetCommand,
  handleRowCommand,
  type RowCommand,
} from './spreadsheet-commands.js';
import { openEditor } from './spreadsheet-editor.js';
import { createExport, loadFile } from './spreadsheet-files.js';
import { renderGrid } from './spreadsheet-grid.js';
import {
  createGridObserver,
  loadEngine,
  handleFilterReset,
  loadSheetFeatures,
} from './spreadsheet-observers.js';
import { SpreadsheetSession } from './spreadsheet-session.js';
import { spreadsheetStyles } from './spreadsheet-styles.js';
import { renderToolbar } from './spreadsheet-toolbar.js';
import type {
  WarCellValue,
  WarSpreadsheetSelectionDetail,
  WarWorkbook,
} from './spreadsheet-types.js';
import { SpreadsheetUi } from './spreadsheet-ui.js';
import { SpreadsheetValue } from './spreadsheet-value.js';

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

  readonly #session: SpreadsheetSession = new SpreadsheetSession({
    accept: (detail) =>
      this.#value.handleChange(this.#ui, detail, (sent, cancelable) =>
        this.emit('change', sent, { cancelable }),
      ),
    changed: () => this.requestUpdate(),
    needEngine: () => void this.#loadEngine(),
  });
  readonly #ui: SpreadsheetUi = new SpreadsheetUi(this, this.#session);
  readonly #value = new SpreadsheetValue(this, this.attachInternals?.());
  #selection = '';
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
    if (!this.#value.load(this.#ui, next)) return;
    this.#ui.editor = undefined;
    handleFilterReset(this.#ui);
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
    this.value = this.#value.initial;
  }

  /** The computed value, formula and shown text of a cell such as `B3`. */
  getCell(
    address: string,
    sheetName?: string,
  ):
    { value: WarCellValue | null; formula?: string; text: string } | undefined {
    return getCellContent(this.#session, address, sheetName);
  }

  /** Writes a cell as if `input` were typed; a number or boolean is stored as is. */
  setCell(
    address: string,
    input: WarCellValue | null,
    sheetName?: string,
  ): boolean {
    return setCellContent(this.#session, address, input, sheetName);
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
    return handleRowCommand(this.#ui, command);
  }

  addSheet(name?: string): Promise<boolean> {
    return handleSheetCommand(this.#ui, 'add', undefined, name);
  }

  removeSheet(name: string): Promise<boolean> {
    const found = getSheetByName(this.#session, name);
    return found
      ? handleSheetCommand(this.#ui, 'remove', found)
      : Promise.resolve(false);
  }

  renameSheet(name: string, next: string): Promise<boolean> {
    const found = getSheetByName(this.#session, name);
    return found
      ? handleSheetCommand(this.#ui, 'rename', found, next)
      : Promise.resolve(false);
  }

  /** Replaces the workbook with a CSV or XLSX file, within the file limits. */
  importFile(file: File): Promise<boolean> {
    return loadFile(this.#ui, file);
  }

  /** The current sheet as CSV. */
  exportCsv(): Promise<Blob | undefined> {
    return createExport(this.#ui, 'csv');
  }

  /** The workbook as XLSX. */
  exportXlsx(): Promise<Blob | undefined> {
    return createExport(this.#ui, 'xlsx');
  }

  async #loadEngine(): Promise<void> {
    if (await loadEngine(this.#ui)) this.#value.handleSubmit(this.#ui);
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    const locale = resolveLocale(
      WarUIConfig.get().locale,
      closestAttribute(this, 'lang'),
    );
    this.#ui.language = locale;
    this.#session.format = { locale, currency: this.currency };
    loadSheetFeatures(this.#ui);
    if (this.readonly) this.#ui.editor = undefined;
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.#resize ??= createGridObserver(this.#ui);
    const detail: WarSpreadsheetSelectionDetail =
      this.#session.describeSelection();
    const key = `${detail.sheet}!${detail.range}!${detail.cell}`;
    if (key === this.#selection) return;
    const first = !this.#selection;
    this.#selection = key;
    if (!first) this.emit('selection-change', detail);
  }

  override render() {
    const ui = this.#ui;
    return html`${this.hideToolbar ? '' : renderToolbar(ui)}
    ${this.hideFormulaBar ? '' : renderFormulaBar(ui)} ${renderGrid(ui)}
    ${this.hideTabs ? '' : renderTabs(ui)} ${renderStatus(ui)}`;
  }

  /** Starts editing the active cell. */
  edit(): void {
    openEditor(this.#ui);
  }
}

defineWarElement('spreadsheet', WarSpreadsheet);

declare global {
  interface HTMLElementTagNameMap {
    'war-spreadsheet': WarSpreadsheet;
  }
}
