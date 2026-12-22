import type {
  WarTextAreaBioSegment,
  WarTextAreaLanguageItem,
} from './text-area-patterns-types.js';

// ---------------------------------------------------------------------------
// F08 — Multi-language Normalization & RTL Detection
// ---------------------------------------------------------------------------

const RTL_LANGUAGE_PREFIXES = new Set([
  'ar',
  'he',
  'fa',
  'ur',
  'dv',
  'ps',
  'yi',
]);

/** Is rtl language code for the text area. */
export function isRtlLanguageCode(code: string): boolean {
  const base = code.trim().toLowerCase().split(/[-_]/)[0] ?? '';
  return RTL_LANGUAGE_PREFIXES.has(base);
}

/** Normalize language items for the text area. @exception default-path */
export function resolveLanguageItems(
  languages: readonly (string | WarTextAreaLanguageItem)[] | undefined,
): readonly WarTextAreaLanguageItem[] {
  if (!languages || languages.length === 0) return [];
  const seen = new Set<string>();
  const result: WarTextAreaLanguageItem[] = [];
  for (const entry of languages) {
    if (typeof entry === 'string') {
      const code = entry.trim();
      if (!code || seen.has(code)) continue;
      seen.add(code);
      result.push({
        code,
        label: code.toUpperCase(),
        dir: isRtlLanguageCode(code) ? 'rtl' : 'ltr',
      });
    } else if (entry && typeof entry.code === 'string') {
      const code = entry.code.trim();
      if (!code || seen.has(code)) continue;
      seen.add(code);
      result.push({
        code,
        label: entry.label || code.toUpperCase(),
        dir: entry.dir ?? (isRtlLanguageCode(code) ? 'rtl' : 'ltr'),
        required: entry.required,
      });
    }
  }
  return result;
}

// ---------------------------------------------------------------------------
// F10 — Bio Link & Mention Tokenizer
// ---------------------------------------------------------------------------

/** Parse bio segments for the text area. */
export function parseBioSegments(
  text: string,
): readonly WarTextAreaBioSegment[] {
  if (!text) return [];
  const segments: WarTextAreaBioSegment[] = [];
  const tokenRegex =
    /(https?:\/\/[^\s<>()]+|www\.[^\s<>()]+|@[a-zA-Z0-9_.-]+|#[a-zA-Z0-9_-]+)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        kind: 'text',
        text: text.slice(lastIndex, match.index),
      });
    }
    const token = match[0];
    if (token.startsWith('http://') || token.startsWith('https://')) {
      segments.push({ kind: 'link', text: token, href: token });
    } else if (token.startsWith('www.')) {
      segments.push({
        kind: 'link',
        text: token,
        href: `https://${token}`,
      });
    } else if (token.startsWith('@')) {
      segments.push({ kind: 'mention', text: token });
    } else if (token.startsWith('#')) {
      segments.push({ kind: 'hashtag', text: token });
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    segments.push({ kind: 'text', text: text.slice(lastIndex) });
  }
  return segments;
}
