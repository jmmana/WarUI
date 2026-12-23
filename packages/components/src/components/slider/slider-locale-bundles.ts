import type { MessageCatalog } from '@warlockcode/warui-core';

/** Built-in lazy locale loaders for common languages beyond en/es. */
export const SLIDER_LOCALE_LOADERS: Readonly<
  Record<string, () => Promise<MessageCatalog>>
> = {
  fr: () =>
    import('./slider-locale-fr.js').then((module) => module.BUILTIN_FR),
  de: () =>
    import('./slider-locale-de.js').then((module) => module.BUILTIN_DE),
  ar: () =>
    import('./slider-locale-ar.js').then((module) => module.BUILTIN_AR),
  ja: () =>
    import('./slider-locale-ja.js').then((module) => module.BUILTIN_JA),
  pl: () =>
    import('./slider-locale-pl.js').then((module) => module.BUILTIN_PL),
};
