import {
  type WarTextAreaFindOptions,
  type WarTextAreaFindResult,
  replaceAllTextMatches,
  findTextMatches,
} from './text-area-editing-helpers.js';
import type {
  WarTextAreaReplaceDetail,
  WarTextAreaFindDetail,
} from './text-area-event-types.js';
import * as Find from './features/find.js';
import { nothing, type TemplateResult } from 'lit';
import { getMessage } from './text-area-i18n-messages.js';
import { focusTextarea } from './text-area-selection.js';
import { applyEditedValue } from './text-area-value-commit.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Opens the find and replace bar and optionally focuses its search input. */
export function openFind(host: WarTextAreaHost, focusInput = true): void {
  host.findOpen = true;
  host.emojiPickerOpen = false;
  host.isSnippetsMenuOpen = false;
  if (host.findQuery) {
    updateFindMatches(host, false);
  }
  if (focusInput) {
    void host.updateComplete.then(() => {
      const input = host.shadowRoot?.querySelector<HTMLInputElement>(
        '[part="find-input"]',
      );
      input?.focus();
      input?.select();
    });
  }
}

/** Closes the find and replace bar and clears find highlights. */
export function closeFind(host: WarTextAreaHost): void {
  if (!host.findOpen) return;
  host.findOpen = false;
  host.findMatches = [];
  host.findCurrentIndex = -1;
  focusTextarea(host, undefined, false);
}

/** Searches inside the text, highlights matches, and returns match summary. */
export function handleFind(
  host: WarTextAreaHost,
  query?: string,
  options?: WarTextAreaFindOptions,
): WarTextAreaFindResult {
  if (query !== undefined) {
    host.findQuery = query;
    host.findOpen = true;
  }
  if (options) {
    if (options.caseSensitive !== undefined) {
      host.findCaseSensitive = options.caseSensitive;
    }
    if (options.wholeWord !== undefined) {
      host.findWholeWord = options.wholeWord;
    }
    if (options.regex !== undefined) {
      host.isFindRegex = options.regex;
    }
  }
  return updateFindMatches(host, true);
}

/** Moves to the next search match. */
export function handleFindNext(host: WarTextAreaHost): WarTextAreaFindResult {
  if (host.findMatches.length === 0) {
    return updateFindMatches(host, true);
  }
  host.findCurrentIndex = (host.findCurrentIndex + 1) % host.findMatches.length;
  return handleReportCurrentFindResult(host, true);
}

/** Moves to the previous search match. */
export function handleFindPrevious(
  host: WarTextAreaHost,
): WarTextAreaFindResult {
  if (host.findMatches.length === 0) {
    return updateFindMatches(host, true);
  }
  host.findCurrentIndex =
    (host.findCurrentIndex - 1 + host.findMatches.length) %
    host.findMatches.length;
  return handleReportCurrentFindResult(host, true);
}

/** Replaces the currently active match and advances to the next one. */
export function handleReplaceNext(
  host: WarTextAreaHost,
  replacement?: string,
): boolean {
  if (host.disabled || host.readOnly) return false;
  if (replacement !== undefined) host.findReplaceText = replacement;
  if (!host.findQuery || host.findMatches.length === 0) return false;
  const index = Math.max(0, host.findCurrentIndex);
  const match = host.findMatches[index];
  if (!match) return false;

  const nextText =
    host.value.slice(0, match.start) +
    host.findReplaceText +
    host.value.slice(match.end);
  const caret = match.start + host.findReplaceText.length;

  applyEditedValue(host, nextText, caret, caret, 'find-replace', {
    groupKind: 'discrete',
  });
  host.emit<WarTextAreaReplaceDetail>('text-area-replace', {
    query: host.findQuery,
    replacement: host.findReplaceText,
    count: 1,
  });
  host.announce(getMessage(host, 'textAreaReplacedCount', { count: 1 }));
  updateFindMatches(host, false);
  return true;
}

/** Replaces all matches of `query` with `replacement` and returns replacement count. */
export function handleReplaceAll(
  host: WarTextAreaHost,
  query?: string,
  replacement?: string,
  options?: WarTextAreaFindOptions,
): number {
  if (host.disabled || host.readOnly) return 0;
  const targetQuery = query ?? host.findQuery;
  const targetReplacement = replacement ?? host.findReplaceText;
  if (query !== undefined) host.findQuery = query;
  if (replacement !== undefined) host.findReplaceText = replacement;
  applyFindOptions(options, host);
  if (!targetQuery) return 0;

  const result = replaceAllTextMatches(
    host.value,
    targetQuery,
    targetReplacement,
    {
      caseSensitive: host.findCaseSensitive,
      wholeWord: host.findWholeWord,
      regex: host.isFindRegex,
    },
  );
  if (result.count === 0) return 0;

  const caret = Math.min(
    result.text.length,
    host.selectionEnd ?? result.text.length,
  );
  applyEditedValue(host, result.text, caret, caret, 'find-replace', {
    groupKind: 'discrete',
  });
  host.emit<WarTextAreaReplaceDetail>('text-area-replace', {
    query: targetQuery,
    replacement: targetReplacement,
    count: result.count,
  });
  host.announce(
    getMessage(host, 'textAreaReplacedCount', { count: result.count }),
  );
  updateFindMatches(host, false);
  return result.count;
}

/** Copies the supplied find options onto the host. */
function applyFindOptions(options: WarTextAreaFindOptions | undefined, host: WarTextAreaHost) {
  if (options) {
    if (options.caseSensitive !== undefined) {
      host.findCaseSensitive = options.caseSensitive;
    }
    if (options.wholeWord !== undefined) {
      host.findWholeWord = options.wholeWord;
    }
    if (options.regex !== undefined) {
      host.isFindRegex = options.regex;
    }
  }
}

/** Refresh find matches for the text area. */
export function updateFindMatches(
  host: WarTextAreaHost,
  announce: boolean,
): WarTextAreaFindResult {
  host.findMatches = host.findQuery
    ? findTextMatches(host.value, host.findQuery, {
        caseSensitive: host.findCaseSensitive,
        wholeWord: host.findWholeWord,
        regex: host.isFindRegex,
      })
    : [];
  if (host.findMatches.length === 0) {
    host.findCurrentIndex = -1;
  } else if (
    host.findCurrentIndex < 0 ||
    host.findCurrentIndex >= host.findMatches.length
  ) {
    host.findCurrentIndex = 0;
  }
  return handleReportCurrentFindResult(host, announce);
}

/** Report current find result for the text area. */
export function handleReportCurrentFindResult(
  host: WarTextAreaHost,
  announce: boolean,
): WarTextAreaFindResult {
  const result: WarTextAreaFindResult = {
    query: host.findQuery,
    count: host.findMatches.length,
    currentIndex: host.findCurrentIndex,
    matches: host.findMatches,
  };
  host.emit<WarTextAreaFindDetail>('text-area-find', {
    query: host.findQuery,
    count: result.count,
    currentIndex: result.currentIndex,
  });
  if (announce && host.findQuery) {
    host.announce(
      result.count > 0
        ? getMessage(host, 'textAreaFindCount', {
            current: result.currentIndex + 1,
            total: result.count,
          })
        : getMessage(host, 'textAreaFindNoMatches'),
    );
  }
  return result;
}

/** Render find bar for the text area. */
export function renderFindBar(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  return host.feature<typeof Find>('find')?.renderFindBar(host) ?? nothing;
}
