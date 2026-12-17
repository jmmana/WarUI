import {
  MAX_HIGHLIGHT_MATCHES,
  type WarTextAreaHighlightKind,
  type WarTextAreaHighlightRange,
  type WarTextAreaHighlightSegment,
  type WarTextAreaValidator,
} from './text-area-field-types.js';
import { getClampedSelectionIndex } from './text-area-field-normalize.js';

function getCompileRegex(
  source: string | RegExp,
  flags: string,
): RegExp | undefined {
  try {
    if (source instanceof RegExp) {
      const combinedFlags = Array.from(
        new Set(
          `${source.flags}${flags}`.replace(/[^dgimsuvy]/g, '').split(''),
        ),
      ).join('');
      return new RegExp(source.source, combinedFlags);
    }
    return new RegExp(source, flags);
  } catch {
    return undefined;
  }
}

function getRegexMatches(
  text: string,
  regex: RegExp,
): WarTextAreaHighlightRange[] {
  const ranges: WarTextAreaHighlightRange[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    if (end > start) {
      ranges.push({ start, end });
    }
    if (match[0].length === 0) {
      regex.lastIndex += 1;
    }
    if (ranges.length >= MAX_HIGHLIGHT_MATCHES) break;
  }
  return ranges;
}

/** Evaluates declarative or functional rules against `value`. */
export function computeValidatorList(
  value: string,
  rules: readonly WarTextAreaValidator[],
  fallbackMessage: string,
): {
  messages: string[];
  suggestions: string[];
  highlights: WarTextAreaHighlightRange[];
} {
  const messages: string[] = [];
  const suggestions: string[] = [];
  const highlights: WarTextAreaHighlightRange[] = [];

  for (const rule of rules) {
    if (typeof rule === 'function') {
      const outcome = rule(value);
      if (outcome === true || outcome === null || outcome === undefined) {
        continue;
      }
      if (outcome === false) {
        messages.push(fallbackMessage);
        continue;
      }
      if (typeof outcome === 'string') {
        if (outcome.trim()) messages.push(outcome);
        continue;
      }
      if (!outcome.valid) {
        messages.push(outcome.message || fallbackMessage);
        if (outcome.suggestion) suggestions.push(outcome.suggestion);
        if (outcome.highlights) highlights.push(...outcome.highlights);
      }
      continue;
    }

    if (!rule || typeof rule !== 'object') continue;

    if (typeof rule.validate === 'function') {
      const outcome = rule.validate(value);
      if (outcome === true) continue;
      if (outcome === false) {
        messages.push(rule.message || fallbackMessage);
        if (rule.suggestion) suggestions.push(rule.suggestion);
        continue;
      }
      if (!outcome.valid) {
        messages.push(rule.message || fallbackMessage);
        if (rule.suggestion) suggestions.push(rule.suggestion);
        if (outcome.highlights) highlights.push(...outcome.highlights);
      }
      continue;
    }

    if (rule.pattern !== undefined) {
      const mode = rule.mode ?? 'match';
      if (mode === 'forbid') {
        const regex = getCompileRegex(rule.pattern, 'gu');
        if (!regex) continue;
        const matches = getRegexMatches(value, regex);
        if (matches.length > 0) {
          messages.push(rule.message || fallbackMessage);
          if (rule.suggestion) suggestions.push(rule.suggestion);
          highlights.push(...matches);
        }
      } else if (mode === 'require') {
        const regex = getCompileRegex(rule.pattern, 'u');
        if (!regex) continue;
        if (!regex.test(value)) {
          messages.push(rule.message || fallbackMessage);
          if (rule.suggestion) suggestions.push(rule.suggestion);
        }
      } else {
        if (!value) continue;
        const source =
          rule.pattern instanceof RegExp ? rule.pattern.source : rule.pattern;
        const regex = getCompileRegex(`^(?:${source})$`, 'su');
        if (regex && !regex.test(value)) {
          messages.push(rule.message || fallbackMessage);
          if (rule.suggestion) suggestions.push(rule.suggestion);
        }
      }
    }
  }

  return { messages, suggestions, highlights };
}

/** Tests the `pattern` attribute against `value` (empty string is valid unless `required`). */
export function isPatternAttribute(value: string, pattern: string): boolean {
  if (!pattern || !value) return true;
  const regex = getCompileRegex(`^(?:${pattern})$`, 'su');
  if (!regex) return true;
  return regex.test(value);
}

/** Merges potentially overlapping highlight spans into ordered non-overlapping segments. */
export function createHighlightSegments(
  text: string,
  spans: readonly {
    start: number;
    end: number;
    kind: WarTextAreaHighlightKind;
  }[],
): WarTextAreaHighlightSegment[] {
  if (!text) return [];
  const clean = spans
    .map((span) => ({
      start: getClampedSelectionIndex(span.start, text.length),
      end: getClampedSelectionIndex(span.end, text.length),
      kind: span.kind,
    }))
    .filter((span) => span.end > span.start)
    .sort((a, b) => a.start - b.start || a.end - b.end);

  if (clean.length === 0) return [{ text }];

  const segments: WarTextAreaHighlightSegment[] = [];
  let cursor = 0;
  for (const span of clean) {
    const start = Math.max(cursor, span.start);
    if (start >= span.end) continue;
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start) });
    }
    segments.push({ text: text.slice(start, span.end), kind: span.kind });
    cursor = span.end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) });
  }
  return segments;
}
