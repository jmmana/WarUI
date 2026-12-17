import {
  type WarTextAreaEventSource,
  normalizeCountMode,
  getPositiveLimit,
  normalizeLineLimitMode,
  enforceLineLimitsOnText,
  normalizeBlocklist,
  findBlocklistMatches,
  sanitizeBlocklistMatches,
  normalizeNonNegativeLimit,
  countText,
  sliceTextByUnits,
  getClampedSelectionIndex,
} from './text-area-helpers.js';
import { resolveEffectiveBoxConfig } from './text-area-layout-sizing.js';
import { getMessage } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** The edited text, caret and notice while the enforcement steps rewrite them. */
export type EditedValue = {
  proposed: string;
  caretStart: number;
  caretEnd: number;
  notice: string;
};

/** The optional settings of an edit. */
export type EditedValueOptions = {
  groupKind?: 'insert' | 'delete' | 'discrete';
  notice?: string;
  skipEnforce?: boolean;
};

/** The outcome of an edit: whether it was applied, the final value and the caret. */
export type EditedValueResult = {
  applied: boolean;
  value: string;
  caretStart: number;
  caretEnd: number;
};

/** Truncates the text to the line count and line length limits when they block. */
export function applyLineLimitStep(
  host: WarTextAreaHost,
  edit: EditedValue,
  mode: ReturnType<typeof normalizeCountMode>,
  locale: string,
): void {
  const maxLinesLim = getPositiveLimit(host.maxLines);
  const maxLineLenLim = getPositiveLimit(host.maxLineLength);
  if (
    normalizeLineLimitMode(host.lineLimitMode) === 'block' &&
    (maxLinesLim !== undefined || maxLineLenLim !== undefined)
  ) {
    const enforced = enforceLineLimitsOnText(
      edit.proposed,
      maxLinesLim,
      maxLineLenLim,
      mode,
      locale,
    );
    if (enforced.linesTruncated && maxLinesLim !== undefined) {
      edit.proposed = enforced.text;
      edit.notice = getMessage(host, 'textAreaMaxLines', { max: maxLinesLim });
    } else if (enforced.lineLengthTruncated && maxLineLenLim !== undefined) {
      edit.proposed = enforced.text;
      edit.notice = getMessage(host, 'textAreaMaxLineLength', {
        max: maxLineLenLim,
      });
    }
  }
}

/** Removes blocklisted terms from the text and moves the caret accordingly. */
export function applyBlocklistStep(
  host: WarTextAreaHost,
  edit: EditedValue,
  locale: string,
): void {
  const blockTerms = normalizeBlocklist(host.blocklist);
  if (host.sanitizeBlocklist && blockTerms.length > 0) {
    const matches = findBlocklistMatches(edit.proposed, blockTerms, locale);
    if (matches.length > 0) {
      edit.proposed = sanitizeBlocklistMatches(edit.proposed, matches);
      let removedBeforeStart = 0;
      let removedBeforeEnd = 0;
      for (const m of matches) {
        if (m.end <= edit.caretStart) removedBeforeStart += m.end - m.start;
        else if (m.start < edit.caretStart)
          removedBeforeStart += edit.caretStart - m.start;
        if (m.end <= edit.caretEnd) removedBeforeEnd += m.end - m.start;
        else if (m.start < edit.caretEnd) removedBeforeEnd += edit.caretEnd - m.start;
      }
      edit.caretStart = Math.max(0, edit.caretStart - removedBeforeStart);
      edit.caretEnd = Math.max(edit.caretStart, edit.caretEnd - removedBeforeEnd);
      edit.notice = getMessage(host, 'textAreaBlocklistRemoved', {
        count: matches.length,
      });
    }
  }
}

/** Truncates the text to the hard limit and announces it. */
export function applyHardLimitStep(
  host: WarTextAreaHost,
  edit: EditedValue,
  mode: ReturnType<typeof normalizeCountMode>,
  locale: string,
): void {
  const effectiveHardLimit =
    normalizeNonNegativeLimit(host.hardLimit) ??
    normalizeNonNegativeLimit(resolveEffectiveBoxConfig(host).maxLength);
  if (
    effectiveHardLimit !== undefined &&
    countText(edit.proposed, mode, locale) > effectiveHardLimit
  ) {
    edit.proposed = sliceTextByUnits(
      edit.proposed,
      effectiveHardLimit,
      mode,
      locale,
    ).sliced;
    edit.caretStart = getClampedSelectionIndex(edit.caretStart, edit.proposed.length);
    edit.caretEnd = getClampedSelectionIndex(edit.caretEnd, edit.proposed.length);
    host.announce(
      getMessage(host, 'textAreaLimitReached', { max: effectiveHardLimit }),
    );
  }
}

