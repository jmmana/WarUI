// Shared by every element: kept apart from component modules so the base
// element does not pull a component into each bundle.

const PSEUDO_ACCENTS: Record<string, string> = {
  a: 'äá',
  e: 'ëé',
  i: 'ïí',
  o: 'öó',
  u: 'üú',
  A: 'Ä',
  E: 'Ë',
  I: 'Ï',
  O: 'Ö',
  U: 'Ü',
  c: 'ç',
  n: 'ñ',
  s: 'š',
  y: 'ÿ',
  z: 'ž',
};

/**
 * Generates pseudo-localized text for layout/clipping and untranslated-string
 * testing while leaving `{placeholder}` tokens intact.
 */
export function pseudoLocalizeText(
  text: string,
  options: {
    expand?: boolean;
    accent?: boolean;
    markUntranslated?: boolean;
    translated?: boolean;
  } = {},
): string {
  if (!text) return text;
  const {
    expand = true,
    accent = true,
    markUntranslated = true,
    translated = false,
  } = options;

  const transformed = text.replace(
    /(\{[\w-]+\})|([^{]+)/g,
    (seg, ph?: string) => {
      if (ph) return ph;
      if (!accent && !expand) return seg;
      let out = '';
      for (const ch of seg) {
        if (accent && Object.hasOwn(PSEUDO_ACCENTS, ch)) {
          out += PSEUDO_ACCENTS[ch];
        } else {
          out += ch;
        }
      }
      if (expand) {
        const padCount = Math.max(2, Math.ceil(seg.trim().length * 0.25));
        if (seg.trim().length > 0) {
          out = `${out}${'~'.repeat(Math.min(6, padCount))}`;
        }
      }
      return out;
    },
  );

  if (markUntranslated && !translated) {
    return `[!! ${transformed} !!]`;
  }
  return `[${transformed}]`;
}
