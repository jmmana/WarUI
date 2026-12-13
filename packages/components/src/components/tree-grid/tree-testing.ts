/**
 * Test helpers for war-tree-grid (A14-F12, A14-F16). They use only public
 * surfaces: the API, ARIA attributes and test ids. They work in jsdom without
 * a layout engine, where virtualisation falls back to drawing the first
 * `viewportRows` rows, so a row that is not drawn is brought in with
 * scrollToNode before it is read.
 */
import type { WarTreeGrid } from './war-tree-grid.js';

export interface TreeHarnessRow {
  id: string;
  level: number;
  /** undefined for leaves. */
  expanded: boolean | undefined;
  selected: boolean;
  text: string;
}

const settleOnce = async (el: WarTreeGrid): Promise<void> => {
  await el.updateComplete;
  await new Promise<void>((r) => setTimeout(r, 0));
};

export class TreeGridHarness {
  private restoreTestIds: boolean | undefined;
  private restoreRows: number | undefined;

  private constructor(readonly element: WarTreeGrid) {}

  /** Attaches to a grid and turns on test ids for the lifetime of the harness. */
  static attach(element: WarTreeGrid): TreeGridHarness {
    const h = new TreeGridHarness(element);
    h.restoreTestIds = element.testIds;
    element.testIds = true;
    return h;
  }

  detach(): void {
    this.element.testIds = this.restoreTestIds ?? false;
    if (this.restoreRows !== undefined)
      this.element.viewportRows = this.restoreRows;
    this.restoreRows = undefined;
  }

  /** Resolves when the grid has no pending render. */
  async whenStable(): Promise<void> {
    for (let i = 0; i < 3; i++) await settleOnce(this.element);
  }

  private find(id: string): HTMLElement | null {
    const t = this.element.platform.testId;
    return (
      this.element.shadowRoot?.querySelector<HTMLElement>(
        t.selector(t.row(id)),
      ) ?? null
    );
  }

  private async rowOrThrow(id: string): Promise<HTMLElement> {
    await this.whenStable();
    let row = this.find(id);
    if (!row && this.element.getNodeById(id)) {
      await this.element.scrollToNode(id, { align: 'center' });
      await this.whenStable();
      row = this.find(id);
    }
    if (!row && this.element.getNodeById(id)) {
      // No layout engine (jsdom): scrolling does not move the window, so the
      // harness widens it to reach the row and restores it on detach.
      const index = this.element.getRows().findIndex((r) => r.key === id);
      this.restoreRows ??= this.element.viewportRows;
      this.element.viewportRows = Math.max(
        this.element.viewportRows,
        index + 20,
      );
      await this.whenStable();
      row = this.find(id);
    }
    if (!row)
      throw new Error(
        `TreeGridHarness: row "${id}" is not in the grid or could not be rendered`,
      );
    return row;
  }

  async expand(id: string): Promise<void> {
    await this.element.expandRow(id);
    await this.whenStable();
  }
  async collapse(id: string): Promise<void> {
    await this.element.collapseRow(id);
    await this.whenStable();
  }
  async select(id: string): Promise<void> {
    await this.element.selectRows([id]);
    await this.whenStable();
  }

  async getRow(id: string): Promise<TreeHarnessRow> {
    return this.read(await this.rowOrThrow(id));
  }

  async getCellText(id: string, column: string): Promise<string> {
    const row = await this.rowOrThrow(id);
    const t = this.element.platform.testId;
    const cell = row.querySelector<HTMLElement>(t.selector(t.cell(id, column)));
    if (!cell)
      throw new Error(
        `TreeGridHarness: cell "${column}" of row "${id}" does not exist`,
      );
    return (cell.textContent ?? '').replace(/\s+/g, ' ').trim();
  }

  getVisibleRows(): TreeHarnessRow[] {
    return [
      ...(this.element.shadowRoot?.querySelectorAll<HTMLElement>(
        '[role="row"][data-testid]',
      ) ?? []),
    ]
      .filter((r) => r.hasAttribute('aria-level'))
      .map((r) => this.read(r));
  }

  private read(row: HTMLElement): TreeHarnessRow {
    const ex = row.getAttribute('aria-expanded');
    return {
      id: row.dataset['key']!,
      level: Number(row.getAttribute('aria-level')),
      expanded: ex === null ? undefined : ex === 'true',
      selected: row.getAttribute('aria-selected') === 'true',
      text: (row.textContent ?? '').replace(/\s+/g, ' ').trim(),
    };
  }
}
