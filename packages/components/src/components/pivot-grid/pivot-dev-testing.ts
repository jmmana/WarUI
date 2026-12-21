/** Deterministic clock and id source for snapshot tests. */
export function createDeterministicSource(seed = 1): {
  now(): number;
  id(prefix?: string): string;
  random(): number;
} {
  let t = 1_700_000_000_000;
  let n = 0;
  let s = seed >>> 0 || 1;
  return {
    now: () => (t += 1000),
    id: (p = 'id') => `${p}-${(n += 1)}`,
    random: () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    },
  };
}


/** The drawn table as plain rows of text, for assertions. */
export function getPivotTableText(el: Element): string[][] {
  return [...(el.shadowRoot?.querySelectorAll('tr:not(.vspacer)') ?? [])].map(
    (tr) =>
      [...tr.querySelectorAll('th, td')].map(
        (c) => c.textContent?.replace(/[+\u2212]/g, '').trim() ?? '',
      ),
  );
}


/** A value cell found by its row and column header text. */
export function getPivotCell(
  el: Element,
  rowLabel: string,
  columnLabel: string,
): HTMLElement | undefined {
  const root = el.shadowRoot;
  if (!root) return undefined;
  const clean = (t: string | null | undefined) =>
    t?.replace(/[+\u2212]/g, '').trim();
  const heads = [
    ...root.querySelectorAll('thead tr:last-child th[role="columnheader"]'),
  ];
  const ci = heads.findIndex((h) => clean(h.textContent) === columnLabel);
  const row = [...root.querySelectorAll('tbody tr')].find(
    (tr) => clean(tr.querySelector('th')?.textContent) === rowLabel,
  );
  if (!row || ci < 0) return undefined;
  return row.querySelectorAll<HTMLElement>('td')[ci];
}


/** Minimal locator interface so the page object works with Playwright. */
export interface WarPivotGridLocatorLike {
  locator(selector: string): WarPivotGridLocatorLike;
  count(): Promise<number>;
  allTextContents(): Promise<string[]>;
  click(): Promise<void>;
  first(): WarPivotGridLocatorLike;
  nth(i: number): WarPivotGridLocatorLike;
}


/** Page object: stable selectors and reads for end-to-end tests. */
export class WarPivotGridPage {
  constructor(private readonly root: WarPivotGridLocatorLike) {}
  static readonly selectors = {
    cell: 'td[role="gridcell"]',
    rowHeader: 'tbody th[role="rowheader"]',
    columnHeader: 'thead th',
    toggle: '.toggle',
  } as const;
  cells(): WarPivotGridLocatorLike {
    return this.root.locator(WarPivotGridPage.selectors.cell);
  }
  rowHeaders(): Promise<string[]> {
    return this.root
      .locator(WarPivotGridPage.selectors.rowHeader)
      .allTextContents();
  }
  columnHeaders(): Promise<string[]> {
    return this.root
      .locator(WarPivotGridPage.selectors.columnHeader)
      .allTextContents();
  }
  async cellTexts(): Promise<string[]> {
    return this.cells().allTextContents();
  }
  async expand(index = 0): Promise<void> {
    await this.root
      .locator(WarPivotGridPage.selectors.toggle)
      .nth(index)
      .click();
  }
}


/** Click a cell like a user: pointer events in order, then click. */
export function handlePivotCellClick(cell: Element): void {
  for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'])
    cell.dispatchEvent(
      new MouseEvent(t, { bubbles: true, composed: true, cancelable: true }),
    );
}
