import { type MessageCatalog } from './catalog.js';
import { componentSpanish } from './messages.generated.js';

/**
 * Every built-in Spanish text of every component, merged. Components do not
 * import it; apps register Spanish with `@warlockcode/warui/locales/es`.
 */
export const spanish = componentSpanish satisfies MessageCatalog;
