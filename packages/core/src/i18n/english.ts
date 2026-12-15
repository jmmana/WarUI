import type { MessageCatalog } from './catalog.js';
import { componentEnglish } from './messages.generated.js';

/**
 * Every built-in English text of every component, merged. Components do not
 * import it: each one registers only its own texts. It stays for hosts that
 * read the whole catalog.
 */
export const english = componentEnglish satisfies MessageCatalog;
