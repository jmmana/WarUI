/** Texts that apps add per locale. */
import { builtin, registry } from './strings.js';
import type { WarDateTimePickerMessages } from './strings.js';

/** Adds a message pack for a locale tag, for every picker. Later packs for a tag merge over earlier ones. */
export function setLocaleText(
  locale: string,
  pack: WarDateTimePickerMessages,
): void {
  registry.set(locale, { ...registry.get(locale), ...pack });
}

/** Removes a registered pack. */
export function applyLocaleTextRemoval(locale: string): boolean {
  return registry.delete(locale);
}

/** The registered pack (or the built-in English catalog) for a tag. */
export function getLocaleText(
  locale: string,
): WarDateTimePickerMessages | undefined {
  return registry.get(locale) ?? builtin[locale];
}
