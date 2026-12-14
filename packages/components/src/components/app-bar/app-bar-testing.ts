import type { WarAppBar } from './war-app-bar.js';

export interface WarAppBarDriver {
  /** Clicks the navigation item with this text, looking inside nested shadow roots. */
  clickNavItem(label: string): Promise<void>;
  /** Types into the search field as a user would. */
  search(query: string): Promise<void>;
  /** Clicks the suggestion with this text. */
  selectSearchResult(label: string): Promise<void>;
  /** Presses the menu button that opens the small-screen drawer. */
  openMobileMenu(): Promise<void>;
  /** Sets the width of the bar and waits for it to lay out again. */
  setContainerWidth(width: number): Promise<void>;
}

function deepFind(
  root: ParentNode,
  selector: string,
  label: string,
): HTMLElement | undefined {
  for (const element of root.querySelectorAll<HTMLElement>(selector))
    if (element.textContent?.replace(/\s+/gu, ' ').trim() === label)
      return element;
  for (const element of root.querySelectorAll('*'))
    if (element.shadowRoot) {
      const found = deepFind(element.shadowRoot, selector, label);
      if (found) return found;
    }
  return undefined;
}

/** A test driver for `war-app-bar` that hides its shadow DOM. */
export function createAppBarDriver(bar: WarAppBar): WarAppBarDriver {
  const part = (name: string): HTMLElement | null | undefined =>
    bar.shadowRoot?.querySelector<HTMLElement>(`[part~="${name}"]`);
  const settle = async (): Promise<void> => {
    await bar.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
  };
  return {
    async clickNavItem(label) {
      await bar.updateComplete;
      const target = deepFind(
        bar.shadowRoot!,
        'a, button, [role="menuitem"]',
        label,
      );
      if (!target) throw new Error(`No navigation item "${label}".`);
      target.click();
      await settle();
    },
    async search(query) {
      await bar.updateComplete;
      const input = bar.shadowRoot?.querySelector<HTMLInputElement>('input');
      if (!input) throw new Error('The search field is not shown.');
      input.dispatchEvent(new Event('focus'));
      input.value = query;
      input.dispatchEvent(new Event('input'));
      await settle();
    },
    async selectSearchResult(label) {
      await bar.updateComplete;
      const option = deepFind(bar.shadowRoot!, '[role="option"]', label);
      if (!option) throw new Error(`No search result "${label}".`);
      option.click();
      await settle();
    },
    async openMobileMenu() {
      await bar.updateComplete;
      const button = part('menu-button');
      if (!button) throw new Error('The menu button is not shown.');
      button.click();
      await settle();
    },
    async setContainerWidth(width) {
      bar.style.inlineSize = `${width}px`;
      await settle();
    },
  };
}
