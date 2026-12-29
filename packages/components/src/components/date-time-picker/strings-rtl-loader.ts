/** Loads the built-in texts of the right-to-left languages, only for the picker that asks for them. */
import { builtin, type WarDateTimePickerMessages } from './strings.js';

const LOADERS: Record<string, () => Promise<{ messages: WarDateTimePickerMessages }>> = {
  ar: () => import('./strings-ar.js'),
  he: () => import('./strings-he.js'),
  fa: () => import('./strings-fa.js'),
  ur: () => import('./strings-ur.js'),
};

/** Loads the texts of a locale's language and calls back once they can be used. */
export function loadRtlTexts(locale: string, onLoad: () => void): void {
  const language = locale.split('-')[0]!;
  const load = LOADERS[language];
  if (!load || builtin[language]) return;
  void load().then((pack) => {
    builtin[language] = pack.messages;
    onLoad();
  });
}
