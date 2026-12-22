import { formatEmailSignatureBlock, formatQuotedEmailReply, type WarTextAreaReviewValue, type WarTextAreaNoteParts, deriveNoteParts } from './text-area-patterns-helpers.js';
import { normalizeNonNegativeLimit, countText, normalizeCountMode } from './text-area-helpers.js';
import { handleCaptureBoundaryError } from './text-area-reliability.js';
import { getLocale, getMessage } from './text-area-i18n-messages.js';
import { applyEditedValue } from './text-area-value-commit.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Inserts an email signature block without duplicating an existing signature. */
export function handleInsertSignature(
  host: WarTextAreaHost,
  sig = host.signature,
): boolean {
  if (host.isEffectivelyDisabled || host.readOnly) return false;
  const block = formatEmailSignatureBlock(sig);
  if (!block) return false;
  if (host.value.includes(block)) return false;
  const prefix =
    host.value.length === 0
      ? '\n\n'
      : host.value.endsWith('\n')
        ? '\n'
        : '\n\n';
  const nextValue = `${host.value}${prefix}${block}`;
  const caret = host.value.length === 0 ? 0 : host.value.length;
  applyEditedValue(host, nextValue, caret, caret, 'programmatic', {
    groupKind: 'discrete',
  });
  host.announce(getMessage(host, 'textAreaEmailSignatureInserted'));
  return true;
}

/** Returns the composed email body including quoted reply text when active. */
export function getEmailBody(host: WarTextAreaHost): string {
  const quoted =
    host.isIncludeQuotedReply && host.quotedText.trim()
      ? formatQuotedEmailReply(host.quotedText)
      : '';
  if (!quoted) return host.value;
  if (!host.value.trim()) return quoted;
  return `${host.value}\n\n${quoted}`;
}

/** Returns the combined review structure (`{ rating, tags, text, complete }`). */
export function getReviewValue(host: WarTextAreaHost): WarTextAreaReviewValue {
  const minLen = normalizeNonNegativeLimit(host.minLength) ?? 20;
  const chars = countText(
    host.value,
    normalizeCountMode(host.countMode),
    getLocale(host),
  );
  return {
    rating: host.rating,
    tags: [...host.selectedTags],
    text: host.value,
    complete:
      host.rating > 0 && host.value.trim().length > 0 && chars >= minLen,
  };
}

/** Derives note title, summary, and full body according to `deriveTitle` rules. */
export function getNoteParts(host: WarTextAreaHost): WarTextAreaNoteParts {
  try {
    return deriveNoteParts(
      host.value,
      host.deriveTitle === true ? undefined : host.deriveTitle || undefined,
      getMessage(host, 'textAreaNoteUntitled'),
    );
  } catch (err) {
    handleCaptureBoundaryError(host, 'deriveTitle', err);
    return {
      title: getMessage(host, 'textAreaNoteUntitled'),
      summary: '',
      body: host.value,
    };
  }
}
export { renderEmailControls, renderReviewControls, renderNotePreview } from './text-area-patterns-email-view.js';
