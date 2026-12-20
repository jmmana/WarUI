import type { WarDropdownButton } from './war-dropdown-button.js';

/** Small driver for tests in any framework. */
export function warDropdownButtonDriver(element: WarDropdownButton) {
  const nodes = () => [
    ...(element.shadowRoot?.querySelectorAll<HTMLElement>('[part~="item"]') ??
      []),
  ];
  return {
    async open() {
      await element.show();
      await element.updateComplete;
    },
    async close() {
      await element.hide();
    },
    labels: () =>
      nodes().map(
        (node) =>
          node.querySelector('[part="label"]')?.textContent?.trim() ?? '',
      ),
    async choose(id: string) {
      await this.open();
      nodes()
        .find((node) => node.dataset.id === id)
        ?.click();
      await element.updateComplete;
    },
  };
}
