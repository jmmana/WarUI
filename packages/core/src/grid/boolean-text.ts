const WORDS: Record<string, { yes: readonly string[]; no: readonly string[] }> =
  {
    en: {
      yes: ['true', 'yes', 'y', '1', 'on'],
      no: ['false', 'no', 'n', '0', 'off'],
    },
    es: {
      yes: ['verdadero', 'si', 'sí', 's', '1', 'activado'],
      no: ['falso', 'no', 'n', '0', 'desactivado'],
    },
    de: {
      yes: ['wahr', 'ja', 'j', '1', 'an'],
      no: ['falsch', 'nein', 'n', '0', 'aus'],
    },
    fr: {
      yes: ['vrai', 'oui', 'o', '1', 'actif'],
      no: ['faux', 'non', 'n', '0', 'inactif'],
    },
  };

/** Words accepted for a language, English always included. */
export function booleanWords(locale: string) {
  const lang = locale.toLowerCase().split('-')[0]!;
  const own = WORDS[lang] ?? WORDS.en!;
  return {
    yes: [...new Set([...own.yes, ...WORDS.en!.yes])],
    no: [...new Set([...own.no, ...WORDS.en!.no])],
  };
}

/** Parses typed text to true, false, or undefined when it is neither. Ignores case and spaces. */
export function parseBooleanText(
  text: string,
  locale = 'en',
): boolean | undefined {
  const key = text.trim().toLocaleLowerCase(locale);
  const words = booleanWords(locale);
  if (words.yes.includes(key)) return true;
  if (words.no.includes(key)) return false;
  return undefined;
}
