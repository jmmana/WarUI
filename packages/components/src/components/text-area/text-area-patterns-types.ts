export type WarTextAreaPattern =
  | 'chat'
  | 'comment'
  | 'ticket'
  | 'sms'
  | 'email'
  | 'review'
  | 'note'
  | 'code'
  | 'bio'
  | 'inline';

export type WarTextAreaSubmitAs =
  'text' | 'trimmed' | 'json' | 'lines' | 'file';

export type WarTextAreaPreviewMode = 'write' | 'preview';

export interface WarTextAreaPromptItem {
  id: string;
  label: string;
  hint?: string;
  snippet?: string;
  keywords?: readonly string[];
  match?: string | RegExp;
  completed?: boolean;
}

export interface WarTextAreaPromptStatus extends WarTextAreaPromptItem {
  done: boolean;
}

export interface WarTextAreaSmsRules {
  gsm7Single?: number;
  gsm7Concat?: number;
  ucs2Single?: number;
  ucs2Concat?: number;
  gsm7Charset?: string;
  gsm7ExtendedCharset?: string;
}

export interface WarTextAreaSmsAnalysis {
  encoding: 'gsm7' | 'ucs2';
  units: number;
  segments: number;
  remaining: number;
  perSegmentLimit: number;
  singleLimit: number;
  encodingSwitched: boolean;
}

export interface WarTextAreaReviewValue {
  rating: number;
  tags: readonly string[];
  text: string;
  complete: boolean;
}

export interface WarTextAreaNoteRules {
  maxTitleLength?: number;
  maxSummaryLength?: number;
  stripMarkdown?: boolean;
  fallbackTitle?: string;
}

export interface WarTextAreaNoteParts {
  title: string;
  summary: string;
  body: string;
}

export interface WarTextAreaLanguageItem {
  code: string;
  label: string;
  dir?: 'ltr' | 'rtl' | 'auto';
  required?: boolean;
}

export interface WarTextAreaBioSegment {
  kind: 'text' | 'link' | 'mention' | 'hashtag';
  text: string;
  href?: string;
}

export interface WarTextAreaDebugState {
  value: string;
  defaultValue: string;
  selectionStart: number;
  selectionEnd: number;
  selectedText: string;
  charCount: number;
  wordCount: number;
  lineCount: number;
  focused: boolean;
  disabled: boolean;
  readOnly: boolean;
  valid: boolean;
  validating: boolean;
  dirty: boolean;
  pristine: boolean;
  touched: boolean;
  errors: readonly string[];
  warnings: readonly string[];
  pattern: string;
  activeLanguage?: string;
  editing?: boolean;
  loading?: boolean;
  invalid?: boolean;
  hasError?: boolean;
  paused?: boolean;
  eventCount?: number;
  containerTier?: string;
  summarized?: boolean;
}

export const BUILTIN_TEXT_AREA_PATTERNS = new Set<string>([
  'chat',
  'comment',
  'ticket',
  'sms',
  'email',
  'review',
  'note',
  'code',
  'bio',
  'inline',
]);

/** Is builtin pattern for the text area. */
export function isBuiltinPattern(
  pattern: string | undefined,
): WarTextAreaPattern | null {
  if (!pattern) return null;
  const normalized = pattern.trim().toLowerCase();
  return BUILTIN_TEXT_AREA_PATTERNS.has(normalized)
    ? (normalized as WarTextAreaPattern)
    : null;
}

/** Normalize submit as for the text area. @exception default-path */
export function resolveSubmitAs(
  value: string | undefined,
): WarTextAreaSubmitAs {
  switch (value) {
    case 'trimmed':
    case 'json':
    case 'lines':
    case 'file':
      return value;
    default:
      return 'text';
  }
}
