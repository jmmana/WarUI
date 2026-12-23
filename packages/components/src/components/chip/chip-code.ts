// Runs code that loads with the attribute or interaction that needs it.
import { featureModule, loadFeature } from '../../base/features.js';
import type { WarChipHost } from './chip-host.js';

/** The requests of each chip that still wait for their code. */
const waiting = new WeakMap<WarChipHost, Set<string>>();

/**
 * Runs `run` at once when the feature is there, else when it arrives. One
 * request waits per feature and action; `isWanted` is asked before a late run.
 * A failed load drops the request, so the next one asks again.
 */
export function handleChipCode<T>(
  host: WarChipHost,
  name: string,
  action: string,
  run: (code: T) => void,
  isWanted: () => boolean = () => host.isConnected,
): void {
  const loaded = featureModule<T>(host, name);
  if (loaded) {
    run(loaded);
    return;
  }
  const key = `${name}:${action}`;
  let keys = waiting.get(host);
  if (!keys) waiting.set(host, (keys = new Set()));
  if (keys.has(key)) return;
  keys.add(key);
  void loadFeature<T>(host, name).then((code) => {
    keys.delete(key);
    if (code && isWanted()) run(code);
  });
}
