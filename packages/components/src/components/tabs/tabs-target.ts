import type { TabsHost } from './tabs-host.js';

/** Executes openTarget for WarTabs. */
export function openTarget(host: TabsHost, id: string): boolean {
  const panel = host.panels().find(
    (child) => child.id === id || child.querySelector(`#${CSS.escape(id)}`),
  );
  const target =
    panel?.id === id
      ? panel
      : panel?.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
  if (!panel || !target) return false;
  host.choose(panel.slot, 'url');
  void host.updateComplete.then(() => {
    target.tabIndex = target.tabIndex < 0 ? -1 : target.tabIndex;
    target.scrollIntoView?.({ block: 'nearest' });
    target.focus();
  });
  return true;
}
