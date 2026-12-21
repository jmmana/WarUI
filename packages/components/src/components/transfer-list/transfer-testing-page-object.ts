import type { TransferSide } from './transfer-testing-queries.js';

/** Minimal Playwright-like surface so the page object needs no dependency. */
export interface TransferPageLike {
  locator(selector: string): TransferLocatorLike;
}

export interface TransferLocatorLike {
  locator(selector: string): TransferLocatorLike;
  click(): Promise<void> | void;
  fill(text: string): Promise<void> | void;
  allTextContents(): Promise<string[]> | string[];
}

export class WarTransferListPO {
  readonly root: TransferLocatorLike;
  constructor(
    readonly page: TransferPageLike,
    readonly scope: { name?: string; testIdPrefix?: string },
  ) {
    const sel = scope.testIdPrefix
      ? `[data-testid="${scope.testIdPrefix}-root"]`
      : `war-transfer-list[aria-label="${scope.name ?? ''}"]`;
    this.root = page.locator(sel);
  }
  get source(): TransferLocatorLike {
    return this.root.locator('[data-side="source"] .list');
  }
  get target(): TransferLocatorLike {
    return this.root.locator('[data-side="target"] .list');
  }
  item(side: TransferSide, label: string): TransferLocatorLike {
    return this.root.locator(
      `[data-side="${side}"] .item:has-text("${label}")`,
    );
  }
  async transfer(
    labels: string[],
    direction: 'toTarget' | 'toSource' = 'toTarget',
  ): Promise<void> {
    const from: TransferSide = direction === 'toTarget' ? 'source' : 'target';
    for (const l of labels) await this.item(from, l).click();
    await this.root
      .locator(
        `button[data-button="${direction === 'toTarget' ? 'moveToTarget' : 'moveToSource'}"]`,
      )
      .click();
  }
  async search(side: TransferSide, text: string): Promise<void> {
    await this.root.locator(`[data-side="${side}"] .search-input`).fill(text);
  }
  async expectTarget(): Promise<string[]> {
    return this.target.locator('.item').allTextContents();
  }
}

/** Handles register transfer test commands. */
export function applyTransferTestCommands(commands: {
  add(name: string, fn: (...a: unknown[]) => unknown): void;
}): string[] {
  const names = ['warTransfer'];
  for (const n of names)
    commands.add(
      n,
      (name: unknown) => `war-transfer-list[aria-label="${String(name)}"]`,
    );
  return names;
}
