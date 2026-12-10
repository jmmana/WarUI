import type { WarContextMenu } from './war-context-menu.js';

const labelsOf = (menu: WarContextMenu): string[] =>
  [...(menu.shadowRoot?.querySelectorAll('[role^="menuitem"]') ?? [])].map(
    (node) => node.textContent?.trim() ?? '',
  );

/**
 * Test helper that pierces the shadow root and queries by role and visible name.
 * It runs in any in-page runner (Vitest, Jest with jsdom/happy-dom, Cypress) and in
 * Playwright through `page.evaluate`.
 */
export function createContextMenuDriver(menu: WarContextMenu) {
  const describe = () =>
    `open=${menu.open}, items=[${labelsOf(menu).join(', ')}]`;
  const fail = (message: string): never => {
    throw new Error(`${message} (${describe()})`);
  };
  return {
    isOpen: () => menu.open,
    items: () => labelsOf(menu),
    async openAt(x: number, y: number) {
      if (!(await menu.openAt(x, y))) fail(`Could not open at ${x}, ${y}`);
      await menu.updateComplete;
    },
    async openForElement(element: Element) {
      if (!(await menu.openForElement(element)))
        fail('Could not open for the element');
      await menu.updateComplete;
    },
    async close() {
      await menu.hide('api');
      await menu.updateComplete;
    },
    /** Chooses an item by visible text, by id (`#id`) or by index. */
    async selectItem(target: string | number) {
      if (!menu.open) fail('The menu is not open');
      const nodes = [
        ...(menu.shadowRoot?.querySelectorAll<HTMLElement>(
          '[role^="menuitem"]',
        ) ?? []),
      ];
      const node =
        typeof target === 'number'
          ? nodes[target]
          : target.startsWith('#')
            ? nodes.find((n) => n.dataset.id === target.slice(1))
            : nodes.find((n) => n.textContent?.trim() === target);
      if (!node) fail(`No item matches ${String(target)}`);
      node!.click();
      await menu.updateComplete;
    },
  };
}
