export const DEFAULT_HISTORY_LIMIT = 100;

export const DEFAULT_DROP_MAX_BYTES = 1_048_576;

export const MAX_FIND_MATCHES = 5000;

export const MAX_EMOJI_RECENTS = 12;

export type WarTextAreaHistoryProgrammaticMode =
  'record' | 'preserve' | 'reset';

export type WarTextAreaTabBehavior = 'focus' | 'indent';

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
