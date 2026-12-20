import type { TabsHost } from '../tabs-host.js';

export {
  store,
  readJson,
  writeJson,
  readStored,
  writeStored,
  forget,
  saveLayout,
  restoreLayout,
  readAddress,
  writeAddress,
} from '../tabs-persistence.js';

const restored = new WeakSet<object>();

/** Restores the stored layout, tab and address once for a tabs host. */
export function setInitialState(host: TabsHost, late = false): void {
  if (restored.has(host)) return;
  restored.add(host);
  host.restoreLayout();
  const stored = host.readStored();
  const open = !host.value || (late && host.value === host.defaultValue);
  if (open && stored) host.apply(stored, 'storage');
  host.readAddress();
  if (!host.value && host.defaultValue) host.value = host.defaultValue;
}

/** Runs the initial restore for hosts that were already rendered when the feature loaded. */
export function createController(host: TabsHost) {
  return {
    hostConnected(): void {
      if (host.hasUpdated) setInitialState(host, true);
    },
  };
}
