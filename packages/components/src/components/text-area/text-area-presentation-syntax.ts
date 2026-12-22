import { getClampedSelectionIndex } from './text-area-helpers.js';
import type {
  WarTextAreaGutterLine,
  WarTextAreaGutterMarker,
  WarTextAreaHighlightInput,
  WarTextAreaHighlightRule,
  WarTextAreaSyntaxSegment,
  WarTextAreaSyntaxSpan,
} from './text-area-presentation-types.js';
import {
  MAX_SYNTAX_MATCHES,
  MAX_SYNTAX_TEXT_LENGTH,
} from './text-area-presentation-normalize.js';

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

function getCompileSyntaxRegex(pattern: string | RegExp): RegExp | undefined {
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

/** Resolves declarative rules, preset strings, or custom tokenizers into highlight spans. @exception default-path */
export function getSyntaxHighlightSpans(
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
        start: getClampedSelectionIndex(span.start, target.length),
        end: getClampedSelectionIndex(span.end, target.length),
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
    rules = PRESET_HIGHLIGHT_RULES[key] ?? PRESET_HIGHLIGHT_RULES.markdown!;
  }

  const spans: WarTextAreaSyntaxSpan[] = getRuleSpans(rules, target);

  return { active: true, spans };
}

/** Collects the syntax spans matched by the highlight rules. */
function getRuleSpans(
  rules: readonly WarTextAreaHighlightRule[],
  target: string,
) {
  const spans: WarTextAreaSyntaxSpan[] = [];
  for (const rule of rules) {
    if (!rule || rule.pattern === undefined) continue;
    const regex = getCompileSyntaxRegex(rule.pattern);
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
  return spans;
}

/** Splits `text` into ordered non-overlapping syntax highlight segments. */
export function createSyntaxHighlightSegments(
  text: string,
  spans: readonly WarTextAreaSyntaxSpan[],
): WarTextAreaSyntaxSegment[] {
  if (!text) return [];
  const clean = spans
    .map((span) => ({
      start: getClampedSelectionIndex(span.start, text.length),
      end: getClampedSelectionIndex(span.end, text.length),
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
