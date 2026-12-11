import type { WarWordCloud } from './war-word-cloud.js';

export interface WarWordCloudDriver {
  getVisibleWords(): string[];
  /** Clicks a word as a user would. */
  selectWord(text: string): Promise<void>;
  hoverWord(text: string): Promise<void>;
  getSelectedWords(): string[];
  getTooltipText(): string;
  hasOverlaps(): boolean;
}

/** A test driver for `war-word-cloud` that hides its shadow DOM. */
export function createWordCloudDriver(cloud: WarWordCloud): WarWordCloudDriver {
  const mark = (text: string): SVGElement => {
    const found = [
      ...(cloud.shadowRoot?.querySelectorAll<SVGElement>('.mark') ?? []),
    ].find((node) =>
      node
        .querySelector('[part~="word"]')
        ?.textContent?.trim()
        .startsWith(text),
    );
    if (!found) throw new Error(`No word "${text}".`);
    return found;
  };
  return {
    getVisibleWords: () =>
      cloud
        .getLayoutItems()
        .filter((item) => item.placed)
        .map((item) => item.text),
    async selectWord(text) {
      mark(text).dispatchEvent(
        new MouseEvent('click', { bubbles: true, composed: true }),
      );
      await cloud.updateComplete;
    },
    async hoverWord(text) {
      mark(text).dispatchEvent(
        new MouseEvent('pointerover', { bubbles: true, composed: true }),
      );
      await cloud.updateComplete;
    },
    getSelectedWords: () =>
      [
        ...(cloud.shadowRoot?.querySelectorAll<SVGElement>('.mark.selected') ??
          []),
      ].map(
        (node) =>
          node.querySelector('[part~="word"]')?.textContent?.trim() ?? '',
      ),
    getTooltipText: () =>
      cloud.shadowRoot
        ?.querySelector('[role="tooltip"], .tip')
        ?.textContent?.trim() ?? '',
    hasOverlaps: () => cloud.hasOverlaps(),
  };
}
