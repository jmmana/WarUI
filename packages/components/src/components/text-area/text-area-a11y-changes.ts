import { countText, countLines } from './text-area-helpers.js';
import {
  MAX_LISTED_LINE_CHANGES,
  type WarTextAreaChangeSnapshot,
} from './text-area-a11y-types.js';

/** Creates a change-tracking snapshot for `describeChanges()`. @exception default-path */
export function createChangeSnapshot(options: {
  value: string;
  countMode: 'grapheme' | 'codepoint' | 'utf16' | 'byte';
  error: string;
  disabled: boolean;
  readOnly: boolean;
  attachmentsCount: number;
}): WarTextAreaChangeSnapshot {
  return {
    value: options.value,
    lines: options.value.split('\n'),
    charCount: countText(options.value, options.countMode),
    lineCount: countLines(options.value),
    error: options.error,
    disabled: options.disabled,
    readOnly: options.readOnly,
    attachmentsCount: options.attachmentsCount,
  };
}

/** Summarises what changed between two snapshots in concise words. */
export function getChangesOverTimeSummary(
  before: WarTextAreaChangeSnapshot,
  after: WarTextAreaChangeSnapshot,
  label: string,
): { summary: string; changed: boolean } {
  const parts: string[] = [];

  if (before.value !== after.value) {
    const lineChanges: string[] = getLineChanges(before, after);

    getTextChangeSummary(lineChanges, after, before, parts);
  }

  if (before.error !== after.error) {
    parts.push(
      after.error ? `error: "${after.error}"` : 'validation error cleared',
    );
  }
  if (before.disabled !== after.disabled) {
    parts.push(after.disabled ? 'now disabled' : 'enabled again');
  }
  if (before.readOnly !== after.readOnly) {
    parts.push(after.readOnly ? 'now read-only' : 'editable again');
  }
  if (before.attachmentsCount !== after.attachmentsCount) {
    parts.push(
      `attachments changed from ${before.attachmentsCount} to ${after.attachmentsCount}`,
    );
  }

  if (parts.length === 0) {
    return { summary: 'No changes.', changed: false };
  }

  const prefix = label.trim() || 'Text area';
  return {
    summary: `${prefix}: ${parts.join('; ')}.`,
    changed: true,
  };
}

export { getChangesOverTimeSummary as summarizeChangesOverTime };

/** Lists how each line changed between two snapshots. */
function getLineChanges(
  before: WarTextAreaChangeSnapshot,
  after: WarTextAreaChangeSnapshot,
) {
  const shared = Math.min(before.lines.length, after.lines.length);
  const lineChanges: string[] = [];
  for (let i = 0; i < shared; i += 1) {
    const prevLine = before.lines[i] ?? '';
    const nextLine = after.lines[i] ?? '';
    if (prevLine !== nextLine) {
      const delta = nextLine.length - prevLine.length;
      const deltaStr = delta >= 0 ? `+${delta}` : `${delta}`;
      lineChanges.push(
        `line ${i + 1} changed (${deltaStr} chars, ${prevLine.length} to ${nextLine.length})`
      );
    }
  }

  if (after.lines.length > before.lines.length) {
    const added = after.lines.length - before.lines.length;
    const fromLine = before.lines.length + 1;
    const toLine = after.lines.length;
    const range = added === 1 ? `line ${fromLine}` : `lines ${fromLine}–${toLine}`;
    lineChanges.push(
      `added ${added} ${added === 1 ? 'line' : 'lines'} (${range})`
    );
  } else if (after.lines.length < before.lines.length) {
    const removed = before.lines.length - after.lines.length;
    const fromLine = after.lines.length + 1;
    const toLine = before.lines.length;
    const range = removed === 1 ? `line ${fromLine}` : `lines ${fromLine}–${toLine}`;
    lineChanges.push(
      `removed ${removed} ${removed === 1 ? 'line' : 'lines'} (${range})`
    );
  }
  return lineChanges;
}

/** Adds the summary of the text edits to the list of change parts. */
function getTextChangeSummary(
  lineChanges: string[],
  after: WarTextAreaChangeSnapshot,
  before: WarTextAreaChangeSnapshot,
  parts: string[],
) {
  const listed = lineChanges.slice(0, MAX_LISTED_LINE_CHANGES);
  const remaining = lineChanges.length - listed.length;
  const charDelta = after.charCount - before.charCount;
  const charDeltaStr = charDelta >= 0 ? `+${charDelta}` : `${charDelta}`;

  if (listed.length > 0) {
    parts.push(
      `${listed.join('; ')}${remaining > 0 ? `; and ${remaining} more line changes` : ''} (total ${after.charCount} chars, ${charDeltaStr})`
    );
  } else {
    parts.push(
      `text updated (${charDeltaStr} chars, total ${after.charCount})`
    );
  }
}
