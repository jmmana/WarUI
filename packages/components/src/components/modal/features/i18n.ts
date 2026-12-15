/**
 * Modal internationalisation, plurals, pseudo-localisation and numbering systems.
 * Roadmap IDs: MODA-A09-F02, MODA-A09-F06, MODA-A09-F07, MODA-A09-F08, MODA-A09-F11.
 */
import type { WarModal } from '../war-modal.js';
import { modalText } from '../modal-i18n.js';

export function text(
  host: WarModal,
  key: string,
  values: Record<string, string | number> = {},
): string {
  return modalText(key, values, {
    locale: host.locale || host.closest('[lang]')?.getAttribute('lang') || '',
    messages: host.messages ?? undefined,
    pseudo: host.pseudoLocale,
    numberingSystem: host.numberingSystem,
  });
}
