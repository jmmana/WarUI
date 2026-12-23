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
export function setInitialState(host: TabsHost): void {
  if (restored.has(host)) return;
  restored.add(host);
  host.restoreLayout();
  const stored = host.readStored();
  if (!host.value && stored) host.apply(stored, 'storage');
  host.readAddress();
  if (!host.value && host.defaultValue) host.value = host.defaultValue;
}
