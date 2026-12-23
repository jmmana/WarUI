import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type { BreadcrumbHost } from './breadcrumb-host.js';

type MenuFeature = typeof import('./features/menu.js');

/** Executes onShortcut for WarBreadcrumb. */
export function handleShortcut(host: BreadcrumbHost, event: KeyboardEvent): void {
  const target = event.composedPath()[0];
  if (target instanceof HTMLInputElement) return;
  if (event.key === 'F2' && host.editable) {
    event.preventDefault();
    host.startEdit();
  } else if (event.altKey && event.key.toLowerCase() === 'c') {
    event.preventDefault();
    void host.copyPath();
  } else if (event.key === '?') {
    host.isHelpOpen = !host.isHelpOpen;
    host.requestUpdate();
  } else if (event.altKey && event.key === 'ArrowDown') {
    const items = host.trail;
    const index = Math.max(
      0,
      items.findIndex(
        (item) => item.siblings?.length || item.children?.length,
      ),
    );
    const item = items[index];
    if (item) {
      event.preventDefault();
      const kind = item.children?.length ? 'children' : 'siblings';
      handleFeatureCall<MenuFeature>(host, 'menu', (menu) => void menu.openItemMenu(host, index, kind));
    }
  }
}
