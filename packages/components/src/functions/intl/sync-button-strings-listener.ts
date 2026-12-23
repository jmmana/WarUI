import { listeners } from '../../components/button/button-strings.js';

/** Subscribes to global provider, pseudo-locale and debug changes. */
export function syncButtonStringsListener(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
