import { sharedMessages } from './localize-controller.js';

/** Adds or replaces built-in text for every component; returns rejected keys. */
export function registerSharedMessages(
  locale: string,
  catalog: Readonly<Record<string, unknown>>,
): Record<string, string[]> {
  return sharedMessages.register(locale, catalog);
}
