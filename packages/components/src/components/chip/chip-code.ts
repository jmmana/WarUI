// Runs code that loads with the attribute or interaction that needs it.
import { featureModule, loadFeature } from '../../base/features.js';
import type { WarChip } from './war-chip.js';
import type { WarChipHost } from './chip-host.js';

/** Runs `run` at once when the feature is there, else when it arrives. */
export function handleChipCode<T>(host: WarChipHost, name: string, run: (code: T) => void): void {
  const element = host as unknown as WarChip;
  const loaded = featureModule<T>(element, name);
  if (loaded) run(loaded);
  else void loadFeature<T>(element, name).then((code) => code && run(code));
}
