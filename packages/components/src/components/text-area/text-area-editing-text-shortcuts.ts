import { getClampedSelectionIndex } from './text-area-helpers.js';
import type { WarTextAreaPasteRules } from './text-area-editing-types.js';

/** The text and selection that result from a wrap shortcut. */
interface WrapShortcutResult {
  text: string;
  selectionStart: number;
  selectionEnd: number;
}

/** Unwraps a selection whose surrounding text already holds the prefix and suffix. */
function unwrapSurroundingMarkers(
  text: string,
  s: number,
  e: number,
  prefix: string,
  suffix: string,
): WrapShortcutResult | undefined {
  if (
    s >= prefix.length &&
    text.slice(s - prefix.length, s) === prefix &&
    text.slice(e, e + suffix.length) === suffix
  ) {
    const nextText =
      text.slice(0, s - prefix.length) +
      text.slice(s, e) +
      text.slice(e + suffix.length);
    return {
      text: nextText,
      selectionStart: s - prefix.length,
      selectionEnd: e - prefix.length,
    };
  }
  return undefined;
}

/** Unwraps a selection that itself includes the prefix and suffix. */
function unwrapSelectedMarkers(
  text: string,
  s: number,
  e: number,
  prefix: string,
  suffix: string,
): WrapShortcutResult | undefined {
  const selected = text.slice(s, e);
  if (
    selected.length >= prefix.length + suffix.length &&
    selected.startsWith(prefix) &&
    selected.endsWith(suffix)
  ) {
    const inner = selected.slice(prefix.length, selected.length - suffix.length, );
    const nextText = text.slice(0, s) + inner + text.slice(e);
    return {
      text: nextText,
      selectionStart: s,
      selectionEnd: s + inner.length,
    };
  }
  return undefined;
}

/** Wraps or unwraps the current selection with prefix/suffix markers (e.g. `**` or `*`). */
export function applyWrapShortcut(
  text: string,
  start: number,
  end: number,
  prefix: string,
  suffix: string,
): WrapShortcutResult {
  const s = getClampedSelectionIndex(start, text.length);
  const e = Math.max(s, getClampedSelectionIndex(end, text.length));
  const selected = text.slice(s, e);

  const unwrapped =
    unwrapSurroundingMarkers(text, s, e, prefix, suffix) ??
    unwrapSelectedMarkers(text, s, e, prefix, suffix);
  if (unwrapped) return unwrapped;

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

/** Exits an empty list item, or continues the list with the given insertion. */
function continueListItem(
  text: string,
  start: number,
  end: number,
  lineStart: number,
  content: string,
  insertion: string,
): { text: string; caret: number } {
  if (!content.trim() && (text[start] === '\n' || start === text.length)) {
    const nextText = `${text.slice(0, lineStart)}${text.slice(start)}`;
    return { text: nextText, caret: lineStart };
  }
  return {
    text: `${text.slice(0, start)}${insertion}${text.slice(end)}`,
    caret: start + insertion.length,
  };
}

/** Handles Enter on markdown/plain-text lists and blockquotes, continuing or exiting empty items. */
export function getContinueListOnEnter(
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
    return continueListItem(text, start, end, lineStart, content!, `\n${indent}${bullet} [ ] `);
  }

  // Unordered list item: - , * , +
  const ulMatch = lineToCaret.match(/^(\s*)([-*+])\s(.*)$/);
  if (ulMatch) {
    const [, indent, bullet, content] = ulMatch;
    return continueListItem(text, start, end, lineStart, content!, `\n${indent}${bullet} `);
  }

  // Ordered list item: 1. , 2)
  const olMatch = lineToCaret.match(/^(\s*)(\d+)([.)])\s(.*)$/);
  if (olMatch) {
    const [, indent, numStr, delim, content] = olMatch;
    const nextNum = Number.parseInt(numStr!, 10) + 1;
    return continueListItem(text, start, end, lineStart, content!, `\n${indent}${nextNum}${delim} `);
  }

  // Blockquote: >
  const quoteMatch = lineToCaret.match(/^(\s*>\s?)(.*)$/);
  if (quoteMatch) {
    const [, prefix, content] = quoteMatch;
    return continueListItem(text, start, end, lineStart, content!, `\n${prefix}`);
  }

  return undefined;
}

/** Indents or outdents all lines intersecting `[start, end]`. */
export function applySelectedLines(
  text: string,
  start: number,
  end: number,
  unit: string,
  outdent: boolean,
): { text: string; selectionStart: number; selectionEnd: number } {
  const s = getClampedSelectionIndex(start, text.length);
  const e = Math.max(s, getClampedSelectionIndex(end, text.length));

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
    const removed = getOutdentRemoval(line, unit);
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

/** Counts the characters removed from a line start when outdenting. */
function getOutdentRemoval(line: string, unit: string) {
  let removed = 0;
  if (line.startsWith(unit)) {
    removed = unit.length;
  } else if (line.startsWith('\t')) {
    removed = 1;
  } else {
    const spaces = line.match(/^ {1,2}/)?.[0].length ?? 0;
    removed = spaces;
  }
  return removed;
}

/** Cleans pasted text according to `WarTextAreaPasteRules`. */
export function getCleanPastedText(
  raw: string,
  rules: WarTextAreaPasteRules,
): { text: string; changed: boolean; truncated: boolean } {
  let text = raw;

  text = getRuleCleanedText(rules, text);

  let isTruncated = false;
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
      if (
        prev >= 0xd800 &&
        prev <= 0xdbff &&
        next >= 0xdc00 &&
        next <= 0xdfff
      ) {
        split -= 1;
      }
      text = text.slice(0, split);
      isTruncated = true;
    }
  }

  return {
    text,
    changed: text !== raw,
    truncated: isTruncated,
  };
}

/** Applies the paste cleaning rules that do not truncate. */
function getRuleCleanedText(rules: WarTextAreaPasteRules, text: string) {
  if (rules.stripHtml) {
    text = text.replace(/<[^>]+>/g, '');
  }

  if (rules.stripControlChars !== false) {
    // Remove zero-width chars, BOM, bidi overrides, and non-printable control chars except \r \n \t.
    text = text.replace(
      /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\uFEFF]/g,
      ''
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
    text = text.replace(/[^\S\r\n]+/g, ' ').replace(/(\r?\n){3,}/g, '$1$1');
  }

  if (rules.trim) {
    text = text.trim();
  }
  return text;
}
