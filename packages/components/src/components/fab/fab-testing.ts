import type { WarFab } from './war-fab.js';

/** Test helpers that drive a FAB through its public surface, not its markup. */
export function fabTesting(fab: WarFab) {
  const settle = async () => {
    await fab.updateComplete;
    await Promise.resolve();
    await fab.updateComplete;
  };
  const actionButtons = () => [
    ...(fab.shadowRoot?.querySelectorAll<HTMLElement>('[data-action]') ?? []),
  ];
  return {
    settle,
    async open() {
      fab.show();
      await settle();
    },
    async close() {
      fab.close();
      await settle();
    },
    async activate() {
      fab.click();
      await settle();
    },
    /** Chooses an action by id; returns false when it is not available. */
    async choose(id: string) {
      if (!fab.isOpen) fab.show();
      await settle();
      const button = actionButtons().find((item) => item.dataset['id'] === id);
      if (!button || button.getAttribute('aria-disabled') === 'true')
        return false;
      button.click();
      await settle();
      return true;
    },
    actionIds: () => actionButtons().map((item) => item.dataset['id'] ?? ''),
    state: () => fab.getState(),
  };
}
