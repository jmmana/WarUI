import { type WarAnchorItem } from './anchor-model.js';
import { WarAnchor } from './war-anchor.js';

/** Small driver for tests in any framework. @exception sync-public-contract */
export function getWarAnchorDriver(element: WarAnchor) {
  const links = () => [
    ...(element.shadowRoot?.querySelectorAll<HTMLElement>('[part~="link"]') ??
      []),
  ];
  return {
    labels: () =>
      links().map(
        (link) => link.querySelector('bdi')?.textContent?.trim() ?? '',
      ),
    active: () => element.value,
    async setData(items: readonly WarAnchorItem[]) {
      element.items = items;
      await element.updateComplete;
    },
    async choose(id: string) {
      links()
        .find((link) => link.dataset['id'] === id)
        ?.click();
      await element.updateComplete;
    },
  };
}
