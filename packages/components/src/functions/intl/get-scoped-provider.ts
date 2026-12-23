import type { WarButtonI18nProvider } from '../../components/button/button-strings.js';
import { scoped } from '../../components/button/button-strings.js';

/** Returns the scoped provider. */
export function getScopedProvider(
  host: Element | undefined,
): WarButtonI18nProvider | undefined {
  for (let node = host?.parentElement; node; node = node.parentElement) {
    const provider = scoped.get(node);
    if (provider) return provider;
  }
  return undefined;
}
