/** Stable `data-testid` attributes, loaded once `testIds` is set. */
import type { WarFeatureController } from '../../../base/features.js';
import type { DataViewHost } from '../data-view-host.js';
import { syncTestIds } from '../testids.js';

/** Creates the controller that keeps the test IDs in step with the rendered list. */
export function createController(host: DataViewHost): WarFeatureController {
  let own = new Set<Element>();
  let watcher: MutationObserver | undefined;
  const sync = (): void => {
    const scheme =
      host.testIds === 'on'
        ? { prefix: host.testIdPrefix || 'wdv', fields: host.layout === 'table' ? host.shownColumns().map((column) => column.field) : [] }
        : undefined;
    own = syncTestIds(host.renderRoot, scheme, own);
  };
  return {
    hostConnected() {
      // Virtual windows and lazy parts add rows without an update of the host.
      watcher ??= new MutationObserver(sync);
      watcher.observe(host.renderRoot, { childList: true, subtree: true });
    },
    hostDisconnected() {
      watcher?.disconnect();
    },
    hostUpdated() {
      sync();
    },
  };
}
