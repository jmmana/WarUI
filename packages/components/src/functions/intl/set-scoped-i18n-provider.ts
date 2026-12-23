import type { WarButtonI18nProvider } from '../../components/button/button-strings.js';
import { scoped } from '../../components/button/button-strings.js';
import { emitStringsChange } from './emit-strings-change.js';

/** Scopes a provider to one container; it beats the global provider. */
export function setScopedI18nProvider(
  container: Element,
  provider: WarButtonI18nProvider | undefined,
): void {
  if (provider) scoped.set(container, provider);
  else scoped.delete(container);
  emitStringsChange();
}
