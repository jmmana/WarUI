import {
  MAX_HIGHLIGHT_MATCHES,
  type WarTextAreaHighlightKind,
  type WarTextAreaHighlightRange,
  type WarTextAreaHighlightSegment,
  type WarTextAreaValidator,
  type WarTextAreaValidatorFn,
  type WarTextAreaValidatorRule,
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

/** The messages, suggestions and highlight ranges collected from validator rules. */
type ValidatorResult = {
  messages: string[];
  suggestions: string[];
  highlights: WarTextAreaHighlightRange[];
};

/** Applies a function rule and records what it reports. */
function applyFunctionValidator(
  rule: WarTextAreaValidatorFn,
  value: string,
  fallbackMessage: string,
  result: ValidatorResult,
): void {
  const outcome = rule(value);
  if (outcome === true || outcome === null || outcome === undefined) return;
  if (outcome === false) {
    result.messages.push(fallbackMessage);
    return;
  }
  if (typeof outcome === 'string') {
    if (outcome.trim()) result.messages.push(outcome);
    return;
  }
  if (!outcome.valid) {
    result.messages.push(outcome.message || fallbackMessage);
    if (outcome.suggestion) result.suggestions.push(outcome.suggestion);
    if (outcome.highlights) result.highlights.push(...outcome.highlights);
  }
}

/** Applies a pattern rule in forbid, require or match mode and records what it reports. */
function applyPatternValidator(
  rule: WarTextAreaValidatorRule & { pattern: string | RegExp },
  value: string,
  fallbackMessage: string,
  result: ValidatorResult,
): void {
  const mode = rule.mode ?? 'match';
  if (mode === 'forbid') {
    const regex = getCompileRegex(rule.pattern, 'gu');
    if (!regex) return;
    const matches = getRegexMatches(value, regex);
    if (matches.length > 0) {
      result.messages.push(rule.message || fallbackMessage);
      if (rule.suggestion) result.suggestions.push(rule.suggestion);
      result.highlights.push(...matches);
    }
  } else if (mode === 'require') {
    const regex = getCompileRegex(rule.pattern, 'u');
    if (!regex) return;
    if (!regex.test(value)) {
      result.messages.push(rule.message || fallbackMessage);
      if (rule.suggestion) result.suggestions.push(rule.suggestion);
    }
  } else {
    if (!value) return;
    const source =
      rule.pattern instanceof RegExp ? rule.pattern.source : rule.pattern;
    const regex = getCompileRegex(`^(?:${source})$`, 'su');
    if (regex && !regex.test(value)) {
      result.messages.push(rule.message || fallbackMessage);
      if (rule.suggestion) result.suggestions.push(rule.suggestion);
    }
  }
}

/** Applies a rule object: its validate callback first, otherwise its pattern. */
function applyRuleValidator(
  rule: WarTextAreaValidatorRule,
  value: string,
  fallbackMessage: string,
  result: ValidatorResult,
): void {
  if (typeof rule.validate === 'function') {
    const outcome = rule.validate(value);
    if (outcome === true) return;
    if (outcome === false) {
      result.messages.push(rule.message || fallbackMessage);
      if (rule.suggestion) result.suggestions.push(rule.suggestion);
      return;
    }
    if (!outcome.valid) {
      result.messages.push(rule.message || fallbackMessage);
      if (rule.suggestion) result.suggestions.push(rule.suggestion);
      if (outcome.highlights) result.highlights.push(...outcome.highlights);
    }
    return;
  }
  if (rule.pattern !== undefined) {
    applyPatternValidator(
      rule as WarTextAreaValidatorRule & { pattern: string | RegExp },
      value,
      fallbackMessage,
      result,
    );
  }
}

/** Evaluates declarative or functional rules against `value`. */
export function computeValidatorList(
  value: string,
  rules: readonly WarTextAreaValidator[],
  fallbackMessage: string,
): ValidatorResult {
  const result: ValidatorResult = {
    messages: [],
    suggestions: [],
    highlights: [],
  };
  for (const rule of rules) {
    if (typeof rule === 'function') {
      applyFunctionValidator(rule, value, fallbackMessage, result);
    } else if (rule && typeof rule === 'object') {
      applyRuleValidator(rule, value, fallbackMessage, result);
    }
  }
  return result;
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
