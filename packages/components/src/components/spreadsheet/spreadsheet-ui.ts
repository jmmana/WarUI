/** The view state of one spreadsheet: scroll, size, layout, editor and drag. */
import {
  cellKey,
  type CellPoint,
  type CellRect,
} from '@warlockcode/warui-core/spreadsheet/address';
import { featureModule, loadFeature } from '../../base/features.js';
import { lookupMessage } from '../../base/messages.js';
import { isLocked } from '@warlockcode/warui-core/spreadsheet/editing';
import type { SheetMeta } from '@warlockcode/warui-core/spreadsheet/model';
import {
  COLUMN_HEADER_HEIGHT,
  createLayout,
  ROW_HEADER_WIDTH,
  getRevealScroll,
  type Layout,
} from './spreadsheet-layout.js';
import type { SpreadsheetSession } from './spreadsheet-session.js';
import type { WarSpreadsheet } from './war-spreadsheet.js';
import type * as interaction from './features/interaction.js';
import type * as rules from './features/rules.js';
import type * as tools from './features/tools.js';
import type { ToolName } from './tools/panel.js';

export interface Editor {
  readonly row: number;
  readonly column: number;
  draft: string;
  /** `enter` typed over the cell: arrows accept and move. */
  mode: 'enter' | 'edit';
  /** Whether the text is being typed in the formula bar. */
  inBar: boolean;
  error?: string;
}

export interface Drag {
  readonly kind: 'select' | 'fill' | 'column' | 'row';
  readonly pointerId: number;
  /** Column or row being resized. */
  readonly index?: number;
  readonly start?: number;
  size?: number;
  target?: CellRect;
}

export class SpreadsheetUi {
  scrollTop = 0;
  scrollLeft = 0;
  width = 800;
  height = 400;
  editor?: Editor;
  drag?: Drag;
  tool?: ToolName;
  /** Id of the sheet whose name is being typed. */
  renaming?: number;
  /** BCP 47 tag of the element. */
  language = 'en-US';
  /** A short message for the status bar. */
  message = '';
  rules?: typeof rules;
  tools?: typeof tools;
  /** Rows a filter hides on the current sheet. */
  filtered: readonly number[] = [];
  #layout?: { meta: SheetMeta; filtered: readonly number[]; layout: Layout };

  constructor(
    readonly host: WarSpreadsheet,
    readonly session: SpreadsheetSession,
  ) {}

  get layout(): Layout {
    const sheet = this.session.sheet;
    const cached = this.#layout;
    if (cached?.meta === sheet.meta && cached.filtered === this.filtered)
      return cached.layout;
    const layout = createLayout(sheet, this.filtered);
    this.#layout = { meta: sheet.meta, filtered: this.filtered, layout };
    return layout;
  }

  /** Whether the user may change a cell. */
  editable(
    { row, column }: CellPoint = this.session.selection.active,
  ): boolean {
    return !this.host.readonly && !isLocked(this.session.sheet, row, column);
  }

  /** Whether no cell of the selection is locked. */
  editableRange(): boolean {
    if (this.host.readonly) return false;
    const sheet = this.session.sheet;
    const r = this.session.range;
    if (sheet.meta.protected) return this.editable();
    for (let row = r.top; row <= r.bottom; row++)
      for (let column = r.left; column <= r.right; column++)
        if (sheet.cells.get(cellKey(row, column))?.locked) return false;
    return true;
  }

  get viewport(): { width: number; height: number } {
    return {
      width: Math.max(0, this.width - ROW_HEADER_WIDTH),
      height: Math.max(0, this.height - COLUMN_HEADER_HEIGHT),
    };
  }

  get grid(): HTMLElement | null {
    return this.host.renderRoot.querySelector<HTMLElement>('.scroller');
  }

  /** The keyboard, pointer, editing and toolbar code, once loaded. */
  get interaction(): typeof interaction | undefined {
    return featureModule<typeof interaction>(this.host, 'interaction');
  }

  /** Loads the interaction code. */
  async loadInteraction(): Promise<typeof interaction | undefined> {
    const module = await loadFeature<typeof interaction>(
      this.host,
      'interaction',
    );
    if (!module) this.say(this.text('loadError'));
    return module;
  }

  /** Loads the tools (structure, sorting, dialogs). */
  async loadTools(): Promise<typeof tools | undefined> {
    this.tools = await loadFeature<typeof tools>(this.host, 'tools');
    if (!this.tools) this.say(this.text('loadError'));
    this.refresh();
    return this.tools;
  }

  openTool(name: ToolName): void {
    this.tool = name;
    this.refresh();
    void this.loadTools().then(async () => {
      await this.host.updateComplete;
      this.host.renderRoot
        .querySelector<HTMLElement>('.panel .focus-me')
        ?.focus();
    });
  }

  closeTool(): void {
    this.tool = undefined;
    this.refresh();
    this.focusGrid();
  }

  /** A built-in text in the language of the element. */
  text(key: string): string {
    const name = `spreadsheet${key[0]!.toUpperCase()}${key.slice(1)}`;
    return lookupMessage(name, this.language);
  }

  /** Scrolls so that a cell is inside the window. */
  reveal({ row, column }: CellPoint): void {
    const grid = this.grid;
    if (!grid) return;
    const { rows, columns } = this.layout;
    const rtl = this.host.matches(':dir(rtl)') ? -1 : 1;
    const view = this.viewport;
    this.scrollTop = getRevealScroll(rows, row, this.scrollTop, view.height);
    this.scrollLeft = getRevealScroll(
      columns,
      column,
      this.scrollLeft,
      view.width,
    );
    void this.host.updateComplete.then(() => {
      grid.scrollTop = this.scrollTop;
      grid.scrollLeft = this.scrollLeft * rtl;
    });
  }

  say(message: string): void {
    this.message = message;
    this.refresh();
  }

  refresh(): void {
    this.host.requestUpdate();
  }

  focusGrid(): void {
    this.grid?.focus({ preventScroll: true });
  }
}
