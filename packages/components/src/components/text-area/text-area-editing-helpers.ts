import { clampSelectionIndex } from './text-area-helpers.js';

export const DEFAULT_HISTORY_LIMIT = 100;
export const HISTORY_GROUP_WINDOW_MS = 600;
export const DEFAULT_DROP_MAX_BYTES = 1_048_576;
export const MAX_FIND_MATCHES = 5000;
export const MAX_EMOJI_RECENTS = 12;

export type WarTextAreaHistoryProgrammaticMode =
  | 'record'
  | 'preserve'
  | 'reset';

export type WarTextAreaTabBehavior = 'focus' | 'indent';

export type WarTextAreaAutocorrect = 'on' | 'off';

export type WarTextAreaAutocapitalize =
  | 'off'
  | 'none'
  | 'sentences'
  | 'words'
  | 'characters';

export type WarTextAreaDictationState = 'idle' | 'listening' | 'error';

export type WarTextAreaSpeakingState = 'idle' | 'speaking' | 'error';

export interface WarTextAreaHistoryEntry {
  value: string;
  selectionStart: number;
  selectionEnd: number;
  timestamp: number;
  groupKind?: 'insert' | 'delete' | 'discrete';
}

export interface WarTextAreaMentionItem {
  id: string;
  label: string;
  value?: string;
  description?: string;
  trigger?: string;
  data?: Record<string, unknown>;
}

export interface WarTextAreaMentionTrigger {
  trigger: string;
  items?: readonly WarTextAreaMentionItem[];
  allowSpaces?: boolean;
  minQueryLength?: number;
}

export interface WarTextAreaMentionToken {
  id: string;
  label: string;
  trigger: string;
  text: string;
  start: number;
  end: number;
  data?: Record<string, unknown>;
}

export interface ActiveMentionMatch {
  triggerConfig: WarTextAreaMentionTrigger;
  query: string;
  startIndex: number;
  endIndex: number;
}

export interface WarTextAreaEmojiEntry {
  char: string;
  name: string;
  shortcodes: readonly string[];
  category: 'smileys' | 'gestures' | 'symbols' | 'objects';
  supportsSkinTone?: boolean;
}

export interface WarTextAreaSnippet {
  id: string;
  label: string;
  body: string;
  shortcut?: string;
  description?: string;
}

export interface WarTextAreaSnippetPlaceholder {
  name: string;
  defaultValue: string;
  start: number;
  end: number;
}

export interface WarTextAreaFindOptions {
  caseSensitive?: boolean;
  wholeWord?: boolean;
  regex?: boolean;
}

export interface WarTextAreaFindMatch {
  start: number;
  end: number;
}

export interface WarTextAreaFindResult {
  query: string;
  count: number;
  currentIndex: number;
  matches: readonly WarTextAreaFindMatch[];
}

export interface WarTextAreaPasteRules {
  trim?: boolean;
  normalizeLineEndings?: 'lf' | 'crlf' | boolean;
  stripControlChars?: boolean;
  collapseWhitespace?: boolean;
  stripHtml?: boolean;
  smartQuotesToPlain?: boolean;
  maxLength?: number;
  notice?: string;
}

export interface WarTextAreaShortcutDoc {
  keys: string;
  action: string;
}

export interface TypographyReplacement {
  text: string;
  caret: number;
  start: number;
  original: string;
  replaced: string;
}

export const EMOJI_SKIN_TONES = [
  '',
  '\u{1F3FB}',
  '\u{1F3FC}',
  '\u{1F3FD}',
  '\u{1F3FE}',
  '\u{1F3FF}',
] as const;

export const WAR_TEXT_AREA_EMOJIS: readonly WarTextAreaEmojiEntry[] = [
  { char: '😀', name: 'Grinning face', shortcodes: ['grinning', 'smile'], category: 'smileys' },
  { char: '😄', name: 'Smiling face with open mouth', shortcodes: ['grin', 'happy'], category: 'smileys' },
  { char: '😊', name: 'Smiling face with smiling eyes', shortcodes: ['blush'], category: 'smileys' },
  { char: '😉', name: 'Winking face', shortcodes: ['wink'], category: 'smileys' },
  { char: '😍', name: 'Smiling face with heart eyes', shortcodes: ['heart_eyes'], category: 'smileys' },
  { char: '🤔', name: 'Thinking face', shortcodes: ['thinking', 'hmm'], category: 'smileys' },
  { char: '🎉', name: 'Party popper', shortcodes: ['tada', 'party'], category: 'objects' },
  { char: '🚀', name: 'Rocket', shortcodes: ['rocket', 'launch'], category: 'objects' },
  { char: '🔥', name: 'Fire', shortcodes: ['fire', 'lit'], category: 'objects' },
  { char: '✨', name: 'Sparkles', shortcodes: ['sparkles'], category: 'objects' },
  { char: '❤️', name: 'Heart symbol', shortcodes: ['heart', 'love'], category: 'symbols' },
  { char: '💡', name: 'Light bulb', shortcodes: ['bulb', 'idea'], category: 'objects' },
  { char: '📌', name: 'Pushpin', shortcodes: ['pushpin', 'pin'], category: 'objects' },
  { char: '📝', name: 'Memo', shortcodes: ['memo', 'note'], category: 'objects' },
  { char: '🐛', name: 'Bug', shortcodes: ['bug'], category: 'objects' },
  { char: '✅', name: 'Check mark button', shortcodes: ['check', 'done'], category: 'symbols' },
  { char: '⚠️', name: 'Warning sign', shortcodes: ['warning', 'warn'], category: 'symbols' },
  { char: 'ℹ️', name: 'Information symbol', shortcodes: ['info'], category: 'symbols' },
  { char: '⭐', name: 'Star', shortcodes: ['star'], category: 'symbols' },
  { char: '👍', name: 'Thumbs up', shortcodes: ['thumbsup', '+1'], category: 'gestures', supportsSkinTone: true },
  { char: '👎', name: 'Thumbs down', shortcodes: ['thumbsdown', '-1'], category: 'gestures', supportsSkinTone: true },
  { char: '👋', name: 'Waving hand', shortcodes: ['wave', 'hello'], category: 'gestures', supportsSkinTone: true },
  { char: '👏', name: 'Clapping hands', shortcodes: ['clap'], category: 'gestures', supportsSkinTone: true },
  { char: '🙏', name: 'Folded hands', shortcodes: ['pray', 'thanks'], category: 'gestures', supportsSkinTone: true },
  { char: '🙌', name: 'Raising hands', shortcodes: ['raised_hands'], category: 'gestures', supportsSkinTone: true },
  { char: '👌', name: 'OK hand', shortcodes: ['ok_hand'], category: 'gestures', supportsSkinTone: true },
  { char: '💪', name: 'Flexed biceps', shortcodes: ['muscle', 'strong'], category: 'gestures', supportsSkinTone: true },
  { char: '✓', name: 'Check mark', shortcodes: ['checkmark'], category: 'symbols' },
  { char: '→', name: 'Rightwards arrow', shortcodes: ['arrow_right', '->'], category: 'symbols' },
  { char: '←', name: 'Leftwards arrow', shortcodes: ['arrow_left', '<-'], category: 'symbols' },
  { char: '•', name: 'Bullet point', shortcodes: ['bullet'], category: 'symbols' },
  { char: '©', name: 'Copyright sign', shortcodes: ['copyright', 'c'], category: 'symbols' },
  { char: '™', name: 'Trade mark sign', shortcodes: ['tm'], category: 'symbols' },
  { char: '€', name: 'Euro sign', shortcodes: ['euro'], category: 'symbols' },
  { char: '£', name: 'Pound sign', shortcodes: ['pound'], category: 'symbols' },
  { char: '°', name: 'Degree sign', shortcodes: ['degree'], category: 'symbols' },
  { char: '—', name: 'Em dash', shortcodes: ['emdash'], category: 'symbols' },
  { char: '…', name: 'Horizontal ellipsis', shortcodes: ['ellipsis'], category: 'symbols' },
];

/** Normalizes `historyLimit` into a non-negative integer. */
export function normalizeHistoryLimit(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_HISTORY_LIMIT;
  }
  return Math.max(0, Math.floor(value));
}

/** Normalizes `historyProgrammatic` rule, defaulting to `'record'`. */
export function normalizeHistoryProgrammatic(
  value: string | undefined,
): WarTextAreaHistoryProgrammaticMode {
  if (value === 'preserve' || value === 'reset' || value === 'record') {
    return value;
  }
  return 'record';
}

/** Normalizes `tabBehavior`, defaulting to `'focus'`. */
export function normalizeTabBehavior(
  value: string | undefined,
): WarTextAreaTabBehavior {
  return value === 'indent' ? 'indent' : 'focus';
}

/** Checks whether a rapid single-character edit should coalesce into the previous undo group. */
export function shouldCoalesceHistoryEdit(
  prev: WarTextAreaHistoryEntry | undefined,
  nextValue: string,
  nextCaret: number,
  now: number,
  nextKind: 'insert' | 'delete' | 'discrete',
): boolean {
  if (!prev || nextKind === 'discrete' || prev.groupKind !== nextKind) {
    return false;
  }
  if (now - prev.timestamp > HISTORY_GROUP_WINDOW_MS) {
    return false;
  }
  const delta = nextValue.length - prev.value.length;
  if (nextKind === 'insert' && delta === 1) {
    const inserted = nextValue.slice(
      Math.max(0, nextCaret - 1),
      nextCaret,
    );
    if (!inserted || /\s/.test(inserted)) return false;
    return nextCaret === prev.selectionEnd + 1;
  }
  if (nextKind === 'delete' && delta === -1) {
    return nextCaret === prev.selectionStart - 1 || nextCaret === prev.selectionStart;
  }
  return false;
}

/** Normalizes trigger configuration from attribute or array. */
export function normalizeMentionTriggers(
  input: readonly (string | WarTextAreaMentionTrigger)[] | string | undefined,
  hasMentions: boolean,
): WarTextAreaMentionTrigger[] {
  const list: (string | WarTextAreaMentionTrigger)[] =
    typeof input === 'string'
      ? input
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      : Array.isArray(input)
        ? (input as readonly (string | WarTextAreaMentionTrigger)[]).slice()
        : [];

  if (list.length === 0 && hasMentions) {
    return [{ trigger: '@' }, { trigger: '#' }];
  }

  const seen = new Set<string>();
  const result: WarTextAreaMentionTrigger[] = [];
  for (const item of list) {
    const config: WarTextAreaMentionTrigger | undefined =
      typeof item === 'string'
        ? item.trim()
          ? { trigger: item.trim() }
          : undefined
        : item && typeof item.trigger === 'string' && item.trigger.trim()
          ? { ...item, trigger: item.trigger.trim() }
          : undefined;
    if (!config || seen.has(config.trigger)) continue;
    seen.add(config.trigger);
    result.push(config);
  }
  return result;
}

/** Detects an active mention/tag trigger before the caret. */
export function detectMentionTrigger(
  text: string,
  caret: number,
  triggers: readonly WarTextAreaMentionTrigger[],
): ActiveMentionMatch | undefined {
  if (triggers.length === 0 || caret <= 0 || caret > text.length) {
    return undefined;
  }
  const before = text.slice(0, caret);
  let best: ActiveMentionMatch | undefined;

  for (const config of triggers) {
    const idx = before.lastIndexOf(config.trigger);
    if (idx === -1) continue;
    const prevChar = idx > 0 ? before[idx - 1] : '';
    if (prevChar && !/[\s([\]{}"'.,;:]/.test(prevChar)) {
      continue;
    }
    const query = before.slice(idx + config.trigger.length);
    if (!config.allowSpaces && /\s/.test(query)) continue;
    if (/[\r\n]/.test(query)) continue;
    const minLen = config.minQueryLength ?? 0;
    if (query.length < minLen) continue;
    if (!best || idx > best.startIndex) {
      best = {
        triggerConfig: config,
        query,
        startIndex: idx,
        endIndex: caret,
      };
    }
  }
  return best;
}

/** Filters mention items by trigger and search query. */
export function filterMentionItems(
  items: readonly WarTextAreaMentionItem[],
  query: string,
  trigger: string,
): WarTextAreaMentionItem[] {
  const needle = query.trim().toLowerCase();
  return items.filter((item) => {
    if (item.trigger && item.trigger !== trigger) return false;
    if (!needle) return true;
    const haystack = [
      item.label,
      item.value ?? '',
      item.description ?? '',
      item.id,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(needle);
  });
}

/** Reconciles tracked mention tokens after text changes, dropping deleted or modified tokens. */
export function reconcileMentionTokens(
  tokens: readonly WarTextAreaMentionToken[],
  nextValue: string,
): WarTextAreaMentionToken[] {
  if (tokens.length === 0 || !nextValue) return [];
  const nextTokens: WarTextAreaMentionToken[] = [];
  let searchFrom = 0;

  for (const token of tokens) {
    if (nextValue.slice(token.start, token.end) === token.text) {
      nextTokens.push(token);
      searchFrom = Math.max(searchFrom, token.end);
      continue;
    }
    const foundAt = nextValue.indexOf(token.text, searchFrom);
    if (foundAt !== -1) {
      nextTokens.push({
        ...token,
        start: foundAt,
        end: foundAt + token.text.length,
      });
      searchFrom = foundAt + token.text.length;
    }
  }
  return nextTokens;
}

/** Applies a Fitzpatrick skin tone index (`0..5`) to a tone-capable emoji. */
export function applySkinTone(
  entry: WarTextAreaEmojiEntry,
  toneIndex: number,
): string {
  if (!entry.supportsSkinTone) return entry.char;
  const clamped = Math.max(0, Math.min(EMOJI_SKIN_TONES.length - 1, Math.floor(toneIndex)));
  const modifier = EMOJI_SKIN_TONES[clamped] ?? '';
  return `${entry.char}${modifier}`;
}

/** Filters built-in local emojis and symbols by query. */
export function filterEmojis(query: string): WarTextAreaEmojiEntry[] {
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
export function replaceShortcodeAtCaret(
  text: string,
  caret: number,
  toneIndex = 0,
): {
  text: string;
  caret: number;
  entry: WarTextAreaEmojiEntry;
  inserted: string;
} | undefined {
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
export function expandSnippetBody(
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
export function matchSnippetShortcut(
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

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Finds all occurrences of `query` in `text` respecting case and whole-word options. */
export function findTextMatches(
  text: string,
  query: string,
  options: WarTextAreaFindOptions = {},
): WarTextAreaFindMatch[] {
  if (!text || !query) return [];
  let source = options.regex ? query : escapeRegExp(query);
  if (options.wholeWord) {
    source = `\\b(?:${source})\\b`;
  }
  const flags = options.caseSensitive ? 'gu' : 'giu';
  let regex: RegExp;
  try {
    regex = new RegExp(source, flags);
  } catch {
    return [];
  }

  const matches: WarTextAreaFindMatch[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    if (end > start) {
      matches.push({ start, end });
    }
    if (match[0].length === 0) {
      regex.lastIndex += 1;
    }
    if (matches.length >= MAX_FIND_MATCHES) break;
  }
  return matches;
}

/** Replaces all matches of `query` with `replacement` and returns updated text + count. */
export function replaceAllTextMatches(
  text: string,
  query: string,
  replacement: string,
  options: WarTextAreaFindOptions = {},
): { text: string; count: number } {
  const matches = findTextMatches(text, query, options);
  if (matches.length === 0) return { text, count: 0 };

  let rebuilt = '';
  let cursor = 0;
  for (const match of matches) {
    rebuilt += text.slice(cursor, match.start);
    rebuilt += replacement;
    cursor = match.end;
  }
  rebuilt += text.slice(cursor);
  return { text: rebuilt, count: matches.length };
}

/** Wraps or unwraps the current selection with prefix/suffix markers (e.g. `**` or `*`). */
export function applyWrapShortcut(
  text: string,
  start: number,
  end: number,
  prefix: string,
  suffix: string,
): { text: string; selectionStart: number; selectionEnd: number } {
  const s = clampSelectionIndex(start, text.length);
  const e = Math.max(s, clampSelectionIndex(end, text.length));
  const selected = text.slice(s, e);

  // Unwrap if the outer text directly surrounding selection already has prefix/suffix
  if (
    s >= prefix.length &&
    text.slice(s - prefix.length, s) === prefix &&
    text.slice(e, e + suffix.length) === suffix
  ) {
    const nextText =
      text.slice(0, s - prefix.length) +
      selected +
      text.slice(e + suffix.length);
    return {
      text: nextText,
      selectionStart: s - prefix.length,
      selectionEnd: e - prefix.length,
    };
  }

  // Unwrap if selection itself includes prefix and suffix
  if (
    selected.length >= prefix.length + suffix.length &&
    selected.startsWith(prefix) &&
    selected.endsWith(suffix)
  ) {
    const inner = selected.slice(prefix.length, selected.length - suffix.length);
    const nextText = text.slice(0, s) + inner + text.slice(e);
    return {
      text: nextText,
      selectionStart: s,
      selectionEnd: s + inner.length,
    };
  }

  const nextText = `${text.slice(0, s)}${prefix}${selected}${suffix}${text.slice(e)}`;
  if (s === e) {
    return {
      text: nextText,
      selectionStart: s + prefix.length,
      selectionEnd: s + prefix.length,
    };
  }
  return {
    text: nextText,
    selectionStart: s + prefix.length,
    selectionEnd: e + prefix.length,
  };
}

/** Handles Enter on markdown/plain-text lists and blockquotes, continuing or exiting empty items. */
export function continueListOnEnter(
  text: string,
  start: number,
  end: number,
): { text: string; caret: number } | undefined {
  if (start !== end) return undefined;
  const lineStart = text.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
  const lineToCaret = text.slice(lineStart, start);

  // Task list item: - [ ] or * [x]
  const taskMatch = lineToCaret.match(/^(\s*)([-*+])\s+\[([ xX])\]\s(.*)$/);
  if (taskMatch) {
    const [, indent, bullet, , content] = taskMatch;
    if (!content!.trim() && (text[start] === '\n' || start === text.length)) {
      const nextText = `${text.slice(0, lineStart)}${text.slice(start)}`;
      return { text: nextText, caret: lineStart };
    }
    const insertion = `\n${indent}${bullet} [ ] `;
    return {
      text: `${text.slice(0, start)}${insertion}${text.slice(end)}`,
      caret: start + insertion.length,
    };
  }

  // Unordered list item: - , * , +
  const ulMatch = lineToCaret.match(/^(\s*)([-*+])\s(.*)$/);
  if (ulMatch) {
    const [, indent, bullet, content] = ulMatch;
    if (!content!.trim() && (text[start] === '\n' || start === text.length)) {
      const nextText = `${text.slice(0, lineStart)}${text.slice(start)}`;
      return { text: nextText, caret: lineStart };
    }
    const insertion = `\n${indent}${bullet} `;
    return {
      text: `${text.slice(0, start)}${insertion}${text.slice(end)}`,
      caret: start + insertion.length,
    };
  }

  // Ordered list item: 1. , 2)
  const olMatch = lineToCaret.match(/^(\s*)(\d+)([.)])\s(.*)$/);
  if (olMatch) {
    const [, indent, numStr, delim, content] = olMatch;
    if (!content!.trim() && (text[start] === '\n' || start === text.length)) {
      const nextText = `${text.slice(0, lineStart)}${text.slice(start)}`;
      return { text: nextText, caret: lineStart };
    }
    const nextNum = Number.parseInt(numStr!, 10) + 1;
    const insertion = `\n${indent}${nextNum}${delim} `;
    return {
      text: `${text.slice(0, start)}${insertion}${text.slice(end)}`,
      caret: start + insertion.length,
    };
  }

  // Blockquote: >
  const quoteMatch = lineToCaret.match(/^(\s*>\s?)(.*)$/);
  if (quoteMatch) {
    const [, prefix, content] = quoteMatch;
    if (!content!.trim() && (text[start] === '\n' || start === text.length)) {
      const nextText = `${text.slice(0, lineStart)}${text.slice(start)}`;
      return { text: nextText, caret: lineStart };
    }
    const insertion = `\n${prefix}`;
    return {
      text: `${text.slice(0, start)}${insertion}${text.slice(end)}`,
      caret: start + insertion.length,
    };
  }

  return undefined;
}

/** Indents or outdents all lines intersecting `[start, end]`. */
export function indentSelectedLines(
  text: string,
  start: number,
  end: number,
  unit: string,
  outdent: boolean,
): { text: string; selectionStart: number; selectionEnd: number } {
  const s = clampSelectionIndex(start, text.length);
  const e = Math.max(s, clampSelectionIndex(end, text.length));

  if (!outdent && s === e) {
    const nextText = `${text.slice(0, s)}${unit}${text.slice(e)}`;
    const pos = s + unit.length;
    return { text: nextText, selectionStart: pos, selectionEnd: pos };
  }

  const blockStart = text.lastIndexOf('\n', Math.max(0, s - 1)) + 1;
  const lineEndIdx = text.indexOf('\n', e);
  const blockEnd = lineEndIdx === -1 ? text.length : lineEndIdx;
  const block = text.slice(blockStart, blockEnd);
  const lines = block.split('\n');

  let firstDelta = 0;
  let totalDelta = 0;
  const updatedLines = lines.map((line, idx) => {
    if (!outdent) {
      if (idx === 0) firstDelta = unit.length;
      totalDelta += unit.length;
      return `${unit}${line}`;
    }
    let removed = 0;
    if (line.startsWith(unit)) {
      removed = unit.length;
    } else if (line.startsWith('\t')) {
      removed = 1;
    } else {
      const spaces = line.match(/^ {1,2}/)?.[0].length ?? 0;
      removed = spaces;
    }
    if (idx === 0) firstDelta = -removed;
    totalDelta -= removed;
    return line.slice(removed);
  });

  const nextText =
    text.slice(0, blockStart) + updatedLines.join('\n') + text.slice(blockEnd);
  const nextStart = Math.max(blockStart, s + firstDelta);
  const nextEnd = Math.max(nextStart, e + totalDelta);
  return {
    text: nextText,
    selectionStart: nextStart,
    selectionEnd: nextEnd,
  };
}

/** Cleans pasted text according to `WarTextAreaPasteRules`. */
export function cleanPastedText(
  raw: string,
  rules: WarTextAreaPasteRules,
): { text: string; changed: boolean; truncated: boolean } {
  let text = raw;

  if (rules.stripHtml) {
    text = text.replace(/<[^>]+>/g, '');
  }

  if (rules.stripControlChars !== false) {
    // Remove zero-width chars, BOM, bidi overrides, and non-printable control chars except \r \n \t.
    text = text.replace(
      /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\uFEFF]/g,
      '',
    );
  }

  if (rules.normalizeLineEndings) {
    const ending = rules.normalizeLineEndings === 'crlf' ? '\r\n' : '\n';
    text = text.replace(/\r\n|\r|\n/g, ending);
  }

  if (rules.smartQuotesToPlain) {
    text = text
      .replace(/[\u201C\u201D\u00AB\u00BB\u201E]/g, '"')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/\u2014/g, '--')
      .replace(/\u2013/g, '-')
      .replace(/\u2026/g, '...');
  }

  if (rules.collapseWhitespace) {
    text = text
      .replace(/[^\S\r\n]+/g, ' ')
      .replace(/(\r?\n){3,}/g, '$1$1');
  }

  if (rules.trim) {
    text = text.trim();
  }

  let truncated = false;
  if (
    typeof rules.maxLength === 'number' &&
    Number.isFinite(rules.maxLength) &&
    rules.maxLength >= 0
  ) {
    const limit = Math.floor(rules.maxLength);
    if (text.length > limit) {
      let split = limit;
      const prev = text.charCodeAt(split - 1);
      const next = text.charCodeAt(split);
      if (prev >= 0xd800 && prev <= 0xdbff && next >= 0xdc00 && next <= 0xdfff) {
        split -= 1;
      }
      text = text.slice(0, split);
      truncated = true;
    }
  }

  return {
    text,
    changed: text !== raw,
    truncated,
  };
}

/** Returns locale-appropriate opening/closing quote characters. */
export function getTypographyQuotePair(locale: string): {
  doubleOpen: string;
  doubleClose: string;
  singleOpen: string;
  singleClose: string;
} {
  const base = locale.split('-')[0]?.toLowerCase() ?? 'en';
  if (base === 'es' || base === 'fr') {
    return {
      doubleOpen: '«',
      doubleClose: '»',
      singleOpen: '‘',
      singleClose: '’',
    };
  }
  if (base === 'de') {
    return {
      doubleOpen: '„',
      doubleClose: '“',
      singleOpen: '‚',
      singleClose: '‘',
    };
  }
  return {
    doubleOpen: '“',
    doubleClose: '”',
    singleOpen: '‘',
    singleClose: '’',
  };
}

/** Applies smart quote and dash/ellipsis replacements for a single typed character. */
export function applySmartTypography(
  prevText: string,
  nextText: string,
  caret: number,
  locale: string,
): TypographyReplacement | undefined {
  if (nextText.length !== prevText.length + 1 || caret < 1 || caret > nextText.length) {
    return undefined;
  }
  const typed = nextText[caret - 1];
  const before = nextText.slice(0, caret - 1);
  const after = nextText.slice(caret);
  const quotes = getTypographyQuotePair(locale);

  if (typed === '"') {
    const isOpening =
      before.length === 0 || /[\s([{\-\u2013\u2014]/.test(before.at(-1)!);
    const replaced = isOpening ? quotes.doubleOpen : quotes.doubleClose;
    return {
      text: `${before}${replaced}${after}`,
      caret,
      start: caret - 1,
      original: '"',
      replaced,
    };
  }

  if (typed === "'") {
    const isOpening =
      before.length === 0 || /[\s([{\-\u2013\u2014]/.test(before.at(-1)!);
    const replaced = isOpening ? quotes.singleOpen : quotes.singleClose;
    return {
      text: `${before}${replaced}${after}`,
      caret,
      start: caret - 1,
      original: "'",
      replaced,
    };
  }

  if (typed === '-' && before.endsWith('-')) {
    const start = caret - 2;
    return {
      text: `${nextText.slice(0, start)}—${after}`,
      caret: start + 1,
      start,
      original: '--',
      replaced: '—',
    };
  }

  if (typed === '.' && before.endsWith('..')) {
    const start = caret - 3;
    return {
      text: `${nextText.slice(0, start)}…${after}`,
      caret: start + 1,
      start,
      original: '...',
      replaced: '…',
    };
  }

  return undefined;
}

/** Parses an `accept` string (e.g. `.txt,.md,text/plain`) into normalized tokens. */
export function parseAcceptTokens(accept: string): string[] {
  return accept
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
}

/** Validates whether a dropped or selected file matches `acceptFiles`. */
export function isAcceptedDropFile(
  file: { name: string; type: string },
  accept: string,
): boolean {
  const tokens = parseAcceptTokens(accept);
  if (tokens.length === 0) return false;
  const fileName = file.name.toLowerCase();
  const mime = file.type.toLowerCase();

  return tokens.some((token) => {
    if (token === '*/*') return true;
    if (token.startsWith('.')) return fileName.endsWith(token);
    if (token.endsWith('/*')) {
      const prefix = token.slice(0, token.length - 1);
      return mime.startsWith(prefix);
    }
    return mime === token;
  });
}

/** Formats byte counts into a compact readable size string. */
export function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Returns documented quick formatting shortcuts for plain text and markdown. */
export function getFormattingShortcutDocs(): readonly WarTextAreaShortcutDoc[] {
  return [
    { keys: 'Ctrl/Cmd+B', action: 'Wrap selection with **bold**' },
    { keys: 'Ctrl/Cmd+I', action: 'Wrap selection with *italic*' },
    { keys: 'Ctrl/Cmd+E', action: 'Wrap selection with `code`' },
    { keys: 'Ctrl/Cmd+K', action: 'Wrap selection as [link](url)' },
    { keys: 'Ctrl/Cmd+Shift+S', action: 'Wrap selection with ~~strikethrough~~' },
    { keys: 'Ctrl/Cmd+]', action: 'Indent selected lines' },
    { keys: 'Ctrl/Cmd+[', action: 'Outdent selected lines' },
    { keys: 'Enter (in list)', action: 'Continue or exit list item' },
  ];
}
