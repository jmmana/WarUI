import { loadButtonProvider } from './load-button-provider.js';
import { listeners } from '../../components/button/button-config.js';

/** Emits the config change. */
export function emitConfigChange(): void {
  loadButtonProvider();
  for (const listener of [...listeners]) listener();
}
