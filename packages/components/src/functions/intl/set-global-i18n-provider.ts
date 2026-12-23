import type { WarButtonI18nProvider } from '../../components/button/button-strings.js';
import { stringsState } from '../../components/button/button-strings.js';
import { emitStringsChange } from './emit-strings-change.js';

/** Sets the global i18n provider. */
export function setGlobalI18nProvider(
  provider: WarButtonI18nProvider | undefined,
): void {
  stringsState.globalProvider = provider;
  emitStringsChange();
}
