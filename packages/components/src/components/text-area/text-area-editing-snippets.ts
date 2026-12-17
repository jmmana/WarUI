import type {
  WarTextAreaEmojiEntry,
  WarTextAreaSnippet,
  WarTextAreaSnippetPlaceholder,
} from './text-area-editing-types.js';
import {
  EMOJI_SKIN_TONES,
  WAR_TEXT_AREA_EMOJIS,
} from './text-area-editing-emoji-data.js';

/** Applies a Fitzpatrick skin tone index (`0..5`) to a tone-capable emoji. */
export function applySkinTone(
  entry: WarTextAreaEmojiEntry,
  toneIndex: number,
): string {
  if (!entry.supportsSkinTone) return entry.char;
  const clamped = Math.max(
    0,
    Math.min(EMOJI_SKIN_TONES.length - 1, Math.floor(toneIndex)),
  );
  const modifier = EMOJI_SKIN_TONES[clamped] ?? '';
  return `${entry.char}${modifier}`;
}

/** Filters built-in local emojis and symbols by query. */
export function getFilteredEmojis(query: string): WarTextAreaEmojiEntry[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...WAR_TEXT_AREA_EMOJIS];
  return WAR_TEXT_AREA_EMOJIS.filter(
    (entry) =>
      entry.name.toLowerCase().includes(needle) ||
      entry.shortcodes.some((code) => code.toLowerCase().includes(needle)) ||
      entry.char === needle,
  );
}

/** Replaces a completed `:shortcode:` immediately before `caret` with its emoji. */
export function applyShortcodeAtCaret(
  text: string,
  caret: number,
  toneIndex = 0,
):
  | {
      text: string;
      caret: number;
      entry: WarTextAreaEmojiEntry;
      inserted: string;
    }
  | undefined {
  if (caret <= 2 || caret > text.length) return undefined;
  const before = text.slice(0, caret);
  const match = before.match(/(?:^|[\s(])(:([a-z0-9_+\-<>]+):)$/i);
  if (!match) return undefined;
  const fullToken = match[1]!;
  const code = match[2]!.toLowerCase();
  const entry = WAR_TEXT_AREA_EMOJIS.find((item) =>
    item.shortcodes.some((sc) => sc.toLowerCase() === code),
  );
  if (!entry) return undefined;
  const inserted = applySkinTone(entry, toneIndex);
  const tokenStart = caret - fullToken.length;
  const nextText = `${text.slice(0, tokenStart)}${inserted}${text.slice(caret)}`;
  return {
    text: nextText,
    caret: tokenStart + inserted.length,
    entry,
    inserted,
  };
}

/** Expands a snippet body, extracting `{{name}}`, `{{name:default}}`, `$1`, and `${1:default}` placeholders. */
export function resolveSnippetBody(
  body: string,
  baseOffset: number,
): { text: string; placeholders: WarTextAreaSnippetPlaceholder[] } {
  const placeholders: WarTextAreaSnippetPlaceholder[] = [];
  let output = '';
  let lastIndex = 0;
  const pattern =
    /\{\{([a-zA-Z0-9_-]+)(?::([^}]*))?\}\}|\$\{(\d+):([^}]*)\}|\$(\d+)/g;

  let match: RegExpExecArray | null;
  while ((match = pattern.exec(body)) !== null) {
    output += body.slice(lastIndex, match.index);
    const name = match[1] ?? `field${match[3] ?? match[5] ?? '1'}`;
    const rawDefault = match[2] ?? match[4] ?? '';
    const fill = rawDefault || name;
    const start = baseOffset + output.length;
    output += fill;
    const end = start + fill.length;
    placeholders.push({ name, defaultValue: fill, start, end });
    lastIndex = match.index + match[0].length;
  }
  output += body.slice(lastIndex);

  return { text: output, placeholders };
}

/** Matches an inline snippet shortcut immediately preceding the caret. */
export function resolveSnippetShortcut(
  text: string,
  caret: number,
  snippets: readonly WarTextAreaSnippet[],
): { snippet: WarTextAreaSnippet; start: number; end: number } | undefined {
  if (caret <= 0 || snippets.length === 0) return undefined;
  const before = text.slice(0, caret);
  for (const snippet of snippets) {
    const shortcut = snippet.shortcut?.trim();
    if (!shortcut) continue;
    // Ignore key-combo shortcuts like Alt+1 or Ctrl+Shift+1 here.
    if (/^(?:ctrl|alt|meta|shift)\+/i.test(shortcut)) continue;
    if (!before.endsWith(shortcut)) continue;
    const start = caret - shortcut.length;
    const prevChar = start > 0 ? before[start - 1] : '';
    if (!prevChar || /\s/.test(prevChar)) {
      return { snippet, start, end: caret };
    }
  }
  return undefined;
}

export { getFilteredEmojis as filterEmojis };

export { applyShortcodeAtCaret as replaceShortcodeAtCaret };
