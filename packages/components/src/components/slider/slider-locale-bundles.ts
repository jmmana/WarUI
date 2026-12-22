import type { MessageCatalog } from '@warlockcode/warui-core';

/** Loads the chunk that holds every built-in pack. */
function loadBuiltinPacks() {
  return import('./slider-builtin-packs.js');
}

/** Built-in lazy locale loaders for common languages beyond en/es. */
export const SLIDER_LOCALE_LOADERS: Readonly<
  Record<string, () => Promise<MessageCatalog>>
> = {
  fr: () => loadBuiltinPacks().then((m) => m.BUILTIN_FR),
  de: () => loadBuiltinPacks().then((m) => m.BUILTIN_DE),
  ar: () => loadBuiltinPacks().then((m) => m.BUILTIN_AR),
  ja: () => loadBuiltinPacks().then((m) => m.BUILTIN_JA),
  pl: () => loadBuiltinPacks().then((m) => m.BUILTIN_PL),
};
