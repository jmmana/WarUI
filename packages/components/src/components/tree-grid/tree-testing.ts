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
    this.element.selectRows([id]);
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

// ----------------------------------------------------------------- A14-F16

export interface TreeLocatorOptions {
  /** Milliseconds to wait for a node or count; default 1000. */
  timeout?: number;
  /** Milliseconds between polls; default 10. */
  interval?: number;
}

export interface TreeCellLocator {
  element(): Promise<HTMLElement>;
  text(): Promise<string>;
}

export interface TreeRowLocator {
  readonly id: string;
  element(): Promise<HTMLElement>;
  expand(): Promise<void>;
  collapse(): Promise<void>;
  cell(column: string): TreeCellLocator;
  isExpanded(): Promise<boolean | undefined>;
}

export interface TreeGridLocator {
  row(id: string): TreeRowLocator;
  scrollToNode(id: string): Promise<void>;
  /** Waits until the grid has exactly `count` rows in its model's visible list. */
  expectRowCount(count: number): Promise<void>;
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Locators for end-to-end tests. They find rows by test id and ARIA, bring
 * rows that are outside the DOM into view with the scroll API, and fail with
 * an error that names the node id after the timeout.
 */
export function createTreeGridLocator(
  grid: WarTreeGrid | (() => WarTreeGrid),
  options: TreeLocatorOptions = {},
): TreeGridLocator {
  const get = () => (typeof grid === 'function' ? grid() : grid);
  const timeout = options.timeout ?? 1000;
  const interval = options.interval ?? 10;

  const until = async <T>(
    what: string,
    probe: () => T | undefined | Promise<T | undefined>,
  ): Promise<T> => {
    const end = Date.now() + timeout;
    for (;;) {
      const found = await probe();
      if (found !== undefined) return found;
      if (Date.now() >= end)
        throw new Error(
          `TreeGridLocator: timed out after ${timeout}ms waiting for ${what}`,
        );
      await sleep(interval);
    }
  };

  const rowElement = (id: string) =>
    until(`row "${id}"`, async () => {
      const el = get();
      if (!el.testIds) el.testIds = true;
      await el.updateComplete;
      const t = el.platform.testId;
      const find = () =>
        el.shadowRoot?.querySelector<HTMLElement>(t.selector(t.row(id))) ??
        undefined;
      let row = find();
      if (!row && el.getNodeById(id)) {
        await el.scrollToNode(id, { align: 'center' });
        await el.updateComplete;
        row = find();
        if (!row) {
          const index = el.getRows().findIndex((r) => r.key === id);
          el.viewportRows = Math.max(el.viewportRows, index + 20);
          await el.updateComplete;
          row = find();
        }
      }
      return row;
    });

  const locatorFor = (id: string): TreeRowLocator => ({
    id,
    element: () => rowElement(id),
    async expand() {
      await get().expandRow(id);
      await get().updateComplete;
    },
    async collapse() {
      await get().collapseRow(id);
      await get().updateComplete;
    },
    async isExpanded() {
      const v = (await rowElement(id)).getAttribute('aria-expanded');
      return v === null ? undefined : v === 'true';
    },
    cell(column) {
      const element = () =>
        until(`cell "${column}" of row "${id}"`, async () => {
          const row = await rowElement(id);
          const t = get().platform.testId;
          return (
            row.querySelector<HTMLElement>(t.selector(t.cell(id, column))) ??
            undefined
          );
        });
      return {
        element,
        async text() {
          return ((await element()).textContent ?? '')
            .replace(/\s+/g, ' ')
            .trim();
        },
      };
    },
  });

  return {
    row: locatorFor,
    async scrollToNode(id) {
      await rowElement(id);
    },
    async expectRowCount(count) {
      let last = -1;
      await until(`${count} rows (saw ${last})`, () => {
        last = get().getRows().length;
        return last === count ? true : undefined;
      }).catch((e: Error) => {
        throw new Error(`${e.message.replace(/\(saw -1\)/, `(saw ${last})`)}`);
      });
    },
  };
}
