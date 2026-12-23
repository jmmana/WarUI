import type { WarPseudoLocale } from '../../components/button/button-strings.js';
import { stringsState } from '../../components/button/button-strings.js';
import { emitStringsChange } from './emit-strings-change.js';

/** Sets the pseudo locale. */
export function setPseudoLocale(
  options: Partial<WarPseudoLocale> | undefined,
): void {
  stringsState.pseudo = options && {
    expansion: options.expansion ?? 30,
    markers: options.markers ?? true,
    forceRtl: options.forceRtl ?? false,
  };
  emitStringsChange();
}
