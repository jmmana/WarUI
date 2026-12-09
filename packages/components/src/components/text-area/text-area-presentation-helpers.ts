import { clampSelectionIndex } from './text-area-helpers.js';

export type WarTextAreaSize = 'sm' | 'md' | 'lg';
export type WarTextAreaDensity = 'compact' | 'comfortable' | 'spacious';
export type WarTextAreaVariant =
  | 'outlined'
  | 'filled'
  | 'underline'
  | 'borderless';
export type WarTextAreaScrollbar = 'auto' | 'styled' | 'native' | 'hidden';
export type WarTextAreaToolbarPosition = 'header' | 'footer' | 'both';

export type WarTextAreaToolbarAction =
  | 'bold'
  | 'italic'
  | 'code'
  | 'link'
  | 'clear'
  | 'copy'
  | 'fullscreen'
  | 'undo'
  | 'redo'
  | 'find'
  | 'custom';

export interface WarTextAreaToolbarItem {
  id: string;
  label: string;
  icon?: string;
  text?: string;
  kind?: 'button' | 'toggle' | 'divider' | 'label';
  pressed?: boolean;
  disabled?: boolean;
  shortcut?: string;
  action?: WarTextAreaToolbarAction;
  onClick?: (area: unknown) => void;
}

export interface WarTextAreaToolbarConfig {
  position?: WarTextAreaToolbarPosition;
  items?: readonly WarTextAreaToolbarItem[];
  footerItems?: readonly WarTextAreaToolbarItem[];
}

export type WarTextAreaHighlightToken =
  | 'keyword'
  | 'mention'
  | 'hashtag'
  | 'string'
  | 'number'
  | 'operator'
  | 'comment'
  | 'url'
  | 'accent';

export type WarTextAreaHighlightDecoration =
  | 'underline'
  | 'dashed'
  | 'pill'
  | 'none';

export interface WarTextAreaHighlightRule {
  id?: string;
  pattern: string | RegExp;
  token?: WarTextAreaHighlightToken;
  label?: string;
  decoration?: WarTextAreaHighlightDecoration;
}

export interface WarTextAreaSyntaxSpan {
  start: number;
  end: number;
  token?: WarTextAreaHighlightToken;
  label?: string;
  decoration?: WarTextAreaHighlightDecoration;
}

export type WarTextAreaHighlightFn = (
  text: string,
) => readonly WarTextAreaSyntaxSpan[];

export type WarTextAreaHighlightInput =
  | readonly WarTextAreaHighlightRule[]
  | WarTextAreaHighlightFn
  | boolean
  | string
  | undefined;

export interface WarTextAreaSyntaxSegment {
  text: string;
  token?: WarTextAreaHighlightToken;
  decoration?: WarTextAreaHighlightDecoration;
  label?: string;
}

export interface WarTextAreaGutterMarker {
  label?: string;
  tone?: 'info' | 'warning' | 'error' | 'success';
  symbol?: string;
}

export interface WarTextAreaGutterLine {
  lineNumber: number;
  text: string;
  marker?: WarTextAreaGutterMarker;
}

export type WarTextAreaSendOnEnter =
  | 'enter'
  | 'mod-enter'
  | 'ctrl-enter'
  | 'meta-enter'
  | 'shift-enter'
  | 'none';

export interface WarTextAreaAttachment {
  id: string;
  name: string;
  size: number;
  type?: string;
  file?: File;
  previewUrl?: string;
  alt?: string;
  status?: 'pending' | 'uploading' | 'uploaded' | 'error';
  error?: string;
  inlineMarker?: string;
}

const MAX_SYNTAX_MATCHES = 500;
const MAX_SYNTAX_TEXT_LENGTH = 50_000;

const SIZE_VALUES = new Set<string>(['sm', 'md', 'lg']);
const DENSITY_VALUES = new Set<string>(['compact', 'comfortable', 'spacious']);
const VARIANT_VALUES = new Set<string>([
  'outlined',
  'filled',
  'underline',
  'borderless',
]);
const SCROLLBAR_VALUES = new Set<string>([
  'auto',
  'styled',
  'native',
  'hidden',
]);
const TOOLBAR_POSITIONS = new Set<string>(['header', 'footer', 'both']);

/** Normalizes size preset, defaulting to `md`. */
export function normalizeSize(value: string | undefined): WarTextAreaSize {
  const norm = value?.trim().toLowerCase();
  if (norm && SIZE_VALUES.has(norm)) return norm as WarTextAreaSize;
  return 'md';
}

/** Normalizes density preset, defaulting to `comfortable`. */
export function normalizeDensity(
  value: string | undefined,
): WarTextAreaDensity {
  const norm = value?.trim().toLowerCase();
  if (norm && DENSITY_VALUES.has(norm)) return norm as WarTextAreaDensity;
  return 'comfortable';
}

/** Normalizes visual variant, defaulting to `outlined`. */
export function normalizeVariant(
  value: string | undefined,
): WarTextAreaVariant {
  const norm = value?.trim().toLowerCase();
  if (norm === 'underlined') return 'underline';
  if (norm && VARIANT_VALUES.has(norm)) return norm as WarTextAreaVariant;
  return 'outlined';
}

/** Normalizes scrollbar style mode, defaulting to `auto`. */
export function normalizeScrollbar(
  value: string | undefined,
): WarTextAreaScrollbar {
  const norm = value?.trim().toLowerCase();
  if (norm && SCROLLBAR_VALUES.has(norm)) return norm as WarTextAreaScrollbar;
  return 'auto';
}

/** Normalizes toolbar placement, defaulting to `header`. */
export function normalizeToolbarPosition(
  value: string | undefined,
): WarTextAreaToolbarPosition {
  const norm = value?.trim().toLowerCase();
  if (norm && TOOLBAR_POSITIONS.has(norm)) {
    return norm as WarTextAreaToolbarPosition;
  }
  return 'header';
}

/** Resolves `toolbar` and `toolbarPosition` into normalized header and footer tool item lists. */
export function resolveToolbarItems(
  toolbar:
    | readonly WarTextAreaToolbarItem[]
    | WarTextAreaToolbarConfig
    | boolean
    | WarTextAreaToolbarPosition
    | undefined,
  toolbarPosition: WarTextAreaToolbarPosition,
): {
  headerItems: readonly WarTextAreaToolbarItem[];
  footerItems: readonly WarTextAreaToolbarItem[];
  showHeaderSlot: boolean;
  showFooterSlot: boolean;
} {
  if (!toolbar) {
    return {
      headerItems: [],
      footerItems: [],
      showHeaderSlot: toolbarPosition === 'header' || toolbarPosition === 'both',
      showFooterSlot: toolbarPosition === 'footer' || toolbarPosition === 'both',
    };
  }
  if (typeof toolbar === 'boolean') {
    return {
      headerItems: [],
      footerItems: [],
      showHeaderSlot: toolbarPosition === 'header' || toolbarPosition === 'both',
      showFooterSlot: toolbarPosition === 'footer' || toolbarPosition === 'both',
    };
  }
  if (typeof toolbar === 'string') {
    const pos = normalizeToolbarPosition(toolbar);
    return {
      headerItems: [],
      footerItems: [],
      showHeaderSlot: pos === 'header' || pos === 'both',
      showFooterSlot: pos === 'footer' || pos === 'both',
    };
  }
  if (Array.isArray(toolbar)) {
    const pos = normalizeToolbarPosition(toolbarPosition);
    return {
      headerItems: pos === 'header' || pos === 'both' ? toolbar : [],
      footerItems: pos === 'footer' || pos === 'both' ? toolbar : [],
      showHeaderSlot: pos === 'header' || pos === 'both',
      showFooterSlot: pos === 'footer' || pos === 'both',
    };
  }

  const config = toolbar as WarTextAreaToolbarConfig;
  const pos = normalizeToolbarPosition(config.position ?? toolbarPosition);
  const baseItems = Array.isArray(config.items) ? config.items : [];
  const customFooter = Array.isArray(config.footerItems)
    ? config.footerItems
    : [];

  return {
    headerItems: pos === 'header' || pos === 'both' ? baseItems : [],
    footerItems:
      customFooter.length > 0
        ? customFooter
        : pos === 'footer' || pos === 'both'
          ? baseItems
          : [],
    showHeaderSlot: pos === 'header' || pos === 'both',
    showFooterSlot:
      customFooter.length > 0 || pos === 'footer' || pos === 'both',
  };
}

const PRESET_HIGHLIGHT_RULES: Readonly<
  Record<string, readonly WarTextAreaHighlightRule[]>
> = {
  query: [
    {
      id: 'keyword',
      pattern:
        /\b(?:SELECT|FROM|WHERE|AND|OR|NOT|IN|IS|NULL|ORDER|BY|GROUP|HAVING|LIMIT|AS|JOIN|ON|LIKE)\b/gi,
      token: 'keyword',
      decoration: 'underline',
    },
    {
      id: 'string',
      pattern: /'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g,
      token: 'string',
      decoration: 'none',
    },
    {
      id: 'number',
      pattern: /\b\d+(?:\.\d+)?\b/g,
      token: 'number',
      decoration: 'none',
    },
    {
      id: 'mention',
      pattern: /(?:^|\s)(@[A-Za-z0-9_.-]+)/g,
      token: 'mention',
      decoration: 'pill',
    },
  ],
  mentions: [
    {
      id: 'mention',
      pattern: /@[A-Za-z0-9_.-]+/g,
      token: 'mention',
      decoration: 'pill',
    },
    {
      id: 'hashtag',
      pattern: /#[A-Za-z0-9_-]+/g,
      token: 'hashtag',
      decoration: 'underline',
    },
  ],
  markdown: [
    {
      id: 'code',
      pattern: /`[^`\n]+`/g,
      token: 'operator',
      decoration: 'pill',
    },
    {
      id: 'mention',
      pattern: /@[A-Za-z0-9_.-]+/g,
      token: 'mention',
      decoration: 'underline',
    },
    {
      id: 'hashtag',
      pattern: /#[A-Za-z0-9_-]+/g,
      token: 'hashtag',
      decoration: 'underline',
    },
    {
      id: 'url',
      pattern: /https?:\/\/[^\s)]+/g,
      token: 'url',
      decoration: 'underline',
    },
  ],
};

function compileSyntaxRegex(pattern: string | RegExp): RegExp | undefined {
  try {
    if (pattern instanceof RegExp) {
      const flags = Array.from(
        new Set(`${pattern.flags}g`.replace(/[^dgimsuvy]/g, '').split('')),
      ).join('');
      return new RegExp(pattern.source, flags);
    }
    if (!pattern) return undefined;
    return new RegExp(pattern, 'g');
  } catch {
    return undefined;
  }
}

/** Resolves declarative rules, preset strings, or custom tokenizers into highlight spans. */
export function collectSyntaxHighlightSpans(
  text: string,
  highlight: WarTextAreaHighlightInput,
): { active: boolean; spans: WarTextAreaSyntaxSpan[] } {
  if (!highlight) return { active: false, spans: [] };
  if (!text) return { active: true, spans: [] };

  const target =
    text.length > MAX_SYNTAX_TEXT_LENGTH
      ? text.slice(0, MAX_SYNTAX_TEXT_LENGTH)
      : text;

  if (typeof highlight === 'function') {
    const raw = highlight(target) ?? [];
    const spans = raw
      .slice(0, MAX_SYNTAX_MATCHES)
      .map((span) => ({
        start: clampSelectionIndex(span.start, target.length),
        end: clampSelectionIndex(span.end, target.length),
        token: span.token ?? 'accent',
        decoration: span.decoration ?? 'underline',
        label: span.label,
      }))
      .filter((span) => span.end > span.start);
    return { active: true, spans };
  }

  let rules: readonly WarTextAreaHighlightRule[] = [];
  if (Array.isArray(highlight)) {
    rules = highlight;
  } else if (highlight === true) {
    rules = PRESET_HIGHLIGHT_RULES.markdown!;
  } else if (typeof highlight === 'string') {
    const key = highlight.trim().toLowerCase();
    rules =
      PRESET_HIGHLIGHT_RULES[key] ?? PRESET_HIGHLIGHT_RULES.markdown!;
  }

  const spans: WarTextAreaSyntaxSpan[] = [];
  for (const rule of rules) {
    if (!rule || rule.pattern === undefined) continue;
    const regex = compileSyntaxRegex(rule.pattern);
    if (!regex) continue;

    let match: RegExpExecArray | null;
    while ((match = regex.exec(target)) !== null) {
      let start = match.index;
      let matchedText = match[0];
      if (match[1] !== undefined && matchedText.startsWith(' ')) {
        start += matchedText.indexOf(match[1]);
        matchedText = match[1];
      }
      const end = start + matchedText.length;
      if (end > start) {
        spans.push({
          start,
          end,
          token: rule.token ?? 'accent',
          decoration: rule.decoration ?? 'underline',
          label: rule.label,
        });
      }
      if (match[0].length === 0) {
        regex.lastIndex += 1;
      }
      if (spans.length >= MAX_SYNTAX_MATCHES) break;
    }
    if (spans.length >= MAX_SYNTAX_MATCHES) break;
  }

  return { active: true, spans };
}

/** Splits `text` into ordered non-overlapping syntax highlight segments. */
export function buildSyntaxHighlightSegments(
  text: string,
  spans: readonly WarTextAreaSyntaxSpan[],
): WarTextAreaSyntaxSegment[] {
  if (!text) return [];
  const clean = spans
    .map((span) => ({
      start: clampSelectionIndex(span.start, text.length),
      end: clampSelectionIndex(span.end, text.length),
      token: span.token ?? 'accent',
      decoration: span.decoration ?? 'underline',
      label: span.label,
    }))
    .filter((span) => span.end > span.start)
    .sort((a, b) => a.start - b.start || a.end - b.end);

  if (clean.length === 0) return [{ text }];

  const segments: WarTextAreaSyntaxSegment[] = [];
  let cursor = 0;
  for (const span of clean) {
    const start = Math.max(cursor, span.start);
    if (start >= span.end) continue;
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start) });
    }
    segments.push({
      text: text.slice(start, span.end),
      token: span.token,
      decoration: span.decoration,
      label: span.label,
    });
    cursor = span.end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) });
  }
  return segments;
}

/** Splits text into logical lines with 1-based line numbers and optional markers. */
export function computeGutterLines(
  text: string,
  markers?: Readonly<Record<number, WarTextAreaGutterMarker>>,
): WarTextAreaGutterLine[] {
  const rawLines = text ? text.split(/\r\n|\r|\n/) : [''];
  return rawLines.map((lineText, idx) => {
    const lineNumber = idx + 1;
    return {
      lineNumber,
      text: lineText,
      marker: markers?.[lineNumber],
    };
  });
}

/** Resolves effective `sendOnEnter` mode taking `pattern="chat"` defaults into account. */
export function resolveSendOnEnter(
  sendOnEnter: boolean | string | undefined,
  isChatPattern: boolean,
): WarTextAreaSendOnEnter {
  if (sendOnEnter === false) return 'none';
  if (sendOnEnter === true) return 'enter';
  if (typeof sendOnEnter === 'string') {
    const norm = sendOnEnter.trim().toLowerCase();
    if (
      norm === 'enter' ||
      norm === 'mod-enter' ||
      norm === 'ctrl-enter' ||
      norm === 'meta-enter' ||
      norm === 'shift-enter' ||
      norm === 'none'
    ) {
      return norm;
    }
    if (norm === 'true' || norm === '') return 'enter';
    if (norm === 'false' || norm === 'off') return 'none';
  }
  return isChatPattern ? 'enter' : 'none';
}

/** Checks whether a keyboard event matches the configured send key combination. */
export function matchesSendKey(
  event: KeyboardEvent,
  mode: WarTextAreaSendOnEnter,
): boolean {
  if (mode === 'none' || event.key !== 'Enter') return false;
  const mod = event.ctrlKey || event.metaKey;
  switch (mode) {
    case 'enter':
      return !event.shiftKey && !mod && !event.altKey;
    case 'shift-enter':
      return event.shiftKey && !mod && !event.altKey;
    case 'mod-enter':
      return mod && !event.shiftKey && !event.altKey;
    case 'ctrl-enter':
      return event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
    case 'meta-enter':
      return event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
    default:
      return false;
  }
}
