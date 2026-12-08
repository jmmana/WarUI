import type { WarResultPage } from './war-result-page.js';

/** Test driver that reads the shadow root through the stable `data-war-*` hooks. */
export function createResultPageDriver(element: WarResultPage) {
  const query = <T extends Element = HTMLElement>(selector: string) =>
    element.shadowRoot?.querySelector<T>(selector) ?? null;
  const content = (selector: string) =>
    query(selector)?.textContent?.trim() ?? '';
  const ready = () => element.updateComplete;
  return {
    ready,
    status: () => query('[data-war-result]')?.dataset.warResult ?? '',
    heading: () => content('.heading'),
    subtitle: () => content('.subtitle'),
    code: () => content('[data-war-code]'),
    actions: () =>
      [
        ...(element.shadowRoot?.querySelectorAll<HTMLElement>(
          '[data-war-action]',
        ) ?? []),
      ].map((node) => node.dataset.warAction!),
    async click(id: string): Promise<boolean> {
      await ready();
      return element.triggerAction(id);
    },
    async toggleDetails(): Promise<boolean> {
      await ready();
      query<HTMLButtonElement>('[data-war-details-toggle]')?.click();
      await ready();
      return element.detailsExpanded;
    },
  };
}
