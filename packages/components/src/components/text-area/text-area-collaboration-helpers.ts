import { clampSelectionIndex } from './text-area-helpers.js';
import type {
  WarTextAreaMentionItem,
  WarTextAreaMentionToken,
  WarTextAreaMentionTrigger,
} from './text-area-editing-helpers.js';

export const DEFAULT_AUTOSAVE_MS = 1000;
export const DEFAULT_MAX_VERSIONS = 20;
export const DEFAULT_MAX_RECENT_VALUES = 10;
export const DEFAULT_LARGE_IMPORT_WARN_BYTES = 524_288;

import { formatTextAreaDate } from './text-area-i18n-helpers.js';

export type WarTextAreaSaveState =
  | 'idle'
  | 'unsaved'
  | 'saving'
  | 'saved'
  | 'error';

export type WarTextAreaPasteImagesMode =
  | boolean
  | 'attachment'
  | 'inline';

export type WarTextAreaFileEncoding = 'utf-8' | 'utf-16le' | 'iso-8859-1';
export type WarTextAreaLineEnding = 'lf' | 'crlf';

export interface WarTextAreaDraftRecord {
  value: string;
  updatedAt: number;
}

export interface WarTextAreaDraftStorage {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): void | Promise<void>;
  removeItem(key: string): void | Promise<void>;
}

export interface WarTextAreaAnnotationReply {
  id: string;
  author?: string;
  body: string;
  createdAt?: string | number;
}

export interface WarTextAreaAnnotation {
  id: string;
  start: number;
  end: number;
  quote?: string;
  author?: string;
  body: string;
  createdAt?: string | number;
  resolved?: boolean;
  replies?: readonly WarTextAreaAnnotationReply[];
}

export interface WarTextAreaAnnotationSegment {
  text: string;
  annotationIds: readonly string[];
}

export interface WarTextAreaVersion {
  id: string;
  value: string;
  label?: string;
  author?: string;
  timestamp: number;
}

export interface WarTextAreaDiffChunk {
  kind: 'equal' | 'insert' | 'delete';
  text: string;
}

export interface WarTextAreaDiffResult {
  fromValue: string;
  toValue: string;
  chunks: readonly WarTextAreaDiffChunk[];
  addedCount: number;
  removedCount: number;
  summary: string;
}

export type WarTextAreaCursorTone =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'success'
  | 'warning';

export interface WarTextAreaRemoteCursor {
  id: string;
  name: string;
  index: number;
  selectionEnd?: number;
  tone?: WarTextAreaCursorTone;
}

export interface WarTextAreaRemoteChange {
  id?: string;
  start: number;
  end: number;
  text: string;
  author?: string;
  value?: string;
}

export interface WarTextAreaCursorSegment {
  text: string;
  cursors: readonly WarTextAreaRemoteCursor[];
  selectedBy: readonly WarTextAreaRemoteCursor[];
}

export interface WarTextAreaResolvedMention {
  id: string;
  label: string;
  trigger: string;
  text: string;
  occurrences: readonly { start: number; end: number }[];
  renamed?: boolean;
  deleted?: boolean;
  data?: Record<string, unknown>;
}

export interface WarTextAreaTransformRequest {
  text: string;
  selectionStart: number;
  selectionEnd: number;
  selectedText: string;
  action?: string;
  targetLanguage?: string;
}

export interface WarTextAreaTransformResult {
  text: string;
  summary?: string;
  language?: string;
}

export type WarTextAreaTransformFn = (
  request: WarTextAreaTransformRequest,
) =>
  | Promise<string | WarTextAreaTransformResult>
  | string
  | WarTextAreaTransformResult;

export interface WarTextAreaTransformAction {
  id: string;
  label: string;
  targetLanguage?: string;
}

/** Normalizes autosave setting into milliseconds or undefined when disabled. */
export function normalizeAutosaveInterval(
  value: boolean | number | undefined,
): number | undefined {
  if (value === true) return DEFAULT_AUTOSAVE_MS;
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return Math.max(50, Math.floor(value));
  }
  return undefined;
}

/** Safely parses a JSON draft record from storage. */
export function parseDraftRecord(
  raw: string | null | undefined,
): WarTextAreaDraftRecord | undefined {
  if (!raw) return undefined;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof (parsed as { value?: unknown }).value === 'string'
    ) {
      const updatedAt = Number((parsed as { updatedAt?: unknown }).updatedAt);
      return {
        value: (parsed as { value: string }).value,
        updatedAt: Number.isFinite(updatedAt) ? updatedAt : Date.now(),
      };
    }
  } catch {
    // Plain string fallback if host stored raw draft text.
    return { value: raw, updatedAt: Date.now() };
  }
  return undefined;
}

/** Formats a relative saved timestamp using component translation strings. */
export function formatSavedTimestamp(
  savedAt: number,
  now: number,
  locale: string,
  t: (
    key:
      | 'textAreaSaveSavedJustNow'
      | 'textAreaSaveSavedSecondsAgo'
      | 'textAreaSaveSavedMinutesAgo'
      | 'textAreaSaveSavedAt',
    values?: Readonly<Record<string, string | number>>,
  ) => string,
  dateOptions?: {
    dateFormat?: Intl.DateTimeFormatOptions;
    calendar?: string;
    timeZone?: string;
    numberingSystem?: string;
  },
): string {
  const hasExplicitDateConfig = Boolean(
    dateOptions?.calendar || dateOptions?.timeZone || dateOptions?.dateFormat,
  );
  if (!hasExplicitDateConfig) {
    const diffSeconds = Math.max(0, Math.floor((now - savedAt) / 1000));
    if (diffSeconds < 10) return t('textAreaSaveSavedJustNow');
    if (diffSeconds < 60) {
      return t('textAreaSaveSavedSecondsAgo', { seconds: diffSeconds });
    }
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) {
      return t('textAreaSaveSavedMinutesAgo', { minutes: diffMinutes });
    }
  }
  const formattedTime =
    formatTextAreaDate(savedAt, {
      locale: locale || 'en',
      dateFormat: dateOptions?.dateFormat ?? {
        hour: 'numeric',
        minute: '2-digit',
      },
      calendar: dateOptions?.calendar,
      timeZone: dateOptions?.timeZone,
      numberingSystem: dateOptions?.numberingSystem,
    }) ?? String(savedAt);
  return t('textAreaSaveSavedAt', { time: formattedTime });
}

/** Computes a single-edit `[editStart, oldEnd, newEnd]` delta between two strings. */
export function computeTextEditDelta(
  prevText: string,
  nextText: string,
): { start: number; oldEnd: number; newEnd: number; delta: number } {
  if (prevText === nextText) {
    return { start: 0, oldEnd: 0, newEnd: 0, delta: 0 };
  }
  let start = 0;
  const minLen = Math.min(prevText.length, nextText.length);
  while (start < minLen && prevText[start] === nextText[start]) {
    start += 1;
  }
  let prevTail = prevText.length;
  let nextTail = nextText.length;
  while (
    prevTail > start &&
    nextTail > start &&
    prevText[prevTail - 1] === nextText[nextTail - 1]
  ) {
    prevTail -= 1;
    nextTail -= 1;
  }
  return {
    start,
    oldEnd: prevTail,
    newEnd: nextTail,
    delta: nextText.length - prevText.length,
  };
}

/** Reconciles annotation character ranges when document text is edited. */
export function reconcileAnnotations(
  annotations: readonly WarTextAreaAnnotation[],
  prevText: string,
  nextText: string,
): WarTextAreaAnnotation[] {
  if (annotations.length === 0 || prevText === nextText) {
    return [...annotations];
  }
  const { start: editStart, oldEnd, newEnd, delta } = computeTextEditDelta(
    prevText,
    nextText,
  );
  return annotations.map((ann) => {
    const rawStart = clampSelectionIndex(ann.start, prevText.length);
    const rawEnd = Math.max(
      rawStart,
      clampSelectionIndex(ann.end, prevText.length),
    );
    let nextStart = rawStart;
    let nextEnd = rawEnd;

    if (rawEnd <= editStart) {
      // Strictly before edit.
    } else if (rawStart >= oldEnd) {
      // Strictly after edit.
      nextStart = rawStart + delta;
      nextEnd = rawEnd + delta;
    } else {
      // Overlaps edit region.
      if (rawStart > editStart) {
        nextStart = Math.min(newEnd, rawStart);
      }
      if (rawEnd < oldEnd) {
        nextEnd = Math.max(nextStart, newEnd);
      } else {
        nextEnd = Math.max(nextStart, rawEnd + delta);
      }
    }

    nextStart = clampSelectionIndex(nextStart, nextText.length);
    nextEnd = Math.max(
      nextStart,
      clampSelectionIndex(nextEnd, nextText.length),
    );
    return {
      ...ann,
      start: nextStart,
      end: nextEnd,
      quote:
        nextEnd > nextStart
          ? nextText.slice(nextStart, nextEnd)
          : ann.quote ?? '',
    };
  });
}

/** Splits `text` into non-overlapping backdrop segments tagged with active annotation IDs. */
export function buildAnnotationSegments(
  text: string,
  annotations: readonly WarTextAreaAnnotation[],
): WarTextAreaAnnotationSegment[] {
  if (!text) return [];
  const valid = annotations
    .filter((a) => !a.resolved)
    .map((a) => ({
      id: a.id,
      start: clampSelectionIndex(a.start, text.length),
      end: clampSelectionIndex(a.end, text.length),
    }))
    .filter((a) => a.end > a.start);

  if (valid.length === 0) {
    return [{ text, annotationIds: [] }];
  }

  const points = new Set<number>([0, text.length]);
  for (const item of valid) {
    points.add(item.start);
    points.add(item.end);
  }
  const sorted = [...points].sort((a, b) => a - b);
  const segments: WarTextAreaAnnotationSegment[] = [];

  for (let i = 0; i < sorted.length - 1; i += 1) {
    const segStart = sorted[i]!;
    const segEnd = sorted[i + 1]!;
    if (segEnd <= segStart) continue;
    const ids = valid
      .filter((a) => a.start <= segStart && a.end >= segEnd)
      .map((a) => a.id);
    segments.push({
      text: text.slice(segStart, segEnd),
      annotationIds: ids,
    });
  }
  return segments;
}

const MAX_LCS_TOKENS = 700;

function tokenizeForDiff(text: string): string[] {
  if (!text) return [];
  const tokens = text.match(/[^\s]+|\s+/g);
  if (tokens && tokens.length <= MAX_LCS_TOKENS) return tokens;
  return text.split(/(?<=\n)/);
}

function mergeDiffChunks(
  raw: WarTextAreaDiffChunk[],
): WarTextAreaDiffChunk[] {
  const merged: WarTextAreaDiffChunk[] = [];
  for (const chunk of raw) {
    if (!chunk.text) continue;
    const prev = merged.at(-1);
    if (prev && prev.kind === chunk.kind) {
      prev.text += chunk.text;
    } else {
      merged.push({ ...chunk });
    }
  }
  return merged;
}

/** Computes a local diff between two text values, bounded for large documents. */
export function computeTextDiff(
  fromValue: string,
  toValue: string,
): WarTextAreaDiffResult {
  if (fromValue === toValue) {
    return {
      fromValue,
      toValue,
      chunks: fromValue ? [{ kind: 'equal', text: fromValue }] : [],
      addedCount: 0,
      removedCount: 0,
      summary: '0 added, 0 removed',
    };
  }

  const fromTokens = tokenizeForDiff(fromValue);
  const toTokens = tokenizeForDiff(toValue);
  const n = fromTokens.length;
  const m = toTokens.length;

  let raw: WarTextAreaDiffChunk[] = [];
  if (n * m <= 250_000) {
    const dp = new Int32Array((n + 1) * (m + 1));
    const cols = m + 1;
    for (let i = n - 1; i >= 0; i -= 1) {
      for (let j = m - 1; j >= 0; j -= 1) {
        dp[i * cols + j] =
          fromTokens[i] === toTokens[j]
            ? 1 + dp[(i + 1) * cols + (j + 1)]!
            : Math.max(dp[(i + 1) * cols + j]!, dp[i * cols + (j + 1)]!);
      }
    }
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (fromTokens[i] === toTokens[j]) {
        raw.push({ kind: 'equal', text: fromTokens[i]! });
        i += 1;
        j += 1;
      } else if (dp[(i + 1) * cols + j]! >= dp[i * cols + (j + 1)]!) {
        raw.push({ kind: 'delete', text: fromTokens[i]! });
        i += 1;
      } else {
        raw.push({ kind: 'insert', text: toTokens[j]! });
        j += 1;
      }
    }
    while (i < n) {
      raw.push({ kind: 'delete', text: fromTokens[i]! });
      i += 1;
    }
    while (j < m) {
      raw.push({ kind: 'insert', text: toTokens[j]! });
      j += 1;
    }
  } else {
    // Prefix/suffix fallback for very large texts.
    const { start, oldEnd, newEnd } = computeTextEditDelta(fromValue, toValue);
    raw = [
      { kind: 'equal', text: fromValue.slice(0, start) },
      { kind: 'delete', text: fromValue.slice(start, oldEnd) },
      { kind: 'insert', text: toValue.slice(start, newEnd) },
      { kind: 'equal', text: fromValue.slice(oldEnd) },
    ];
  }

  const chunks = mergeDiffChunks(raw);
  let addedCount = 0;
  let removedCount = 0;
  for (const chunk of chunks) {
    if (chunk.kind === 'insert') addedCount += chunk.text.length;
    else if (chunk.kind === 'delete') removedCount += chunk.text.length;
  }

  return {
    fromValue,
    toValue,
    chunks,
    addedCount,
    removedCount,
    summary: `${addedCount} added, ${removedCount} removed`,
  };
}

/** Keeps the most recent versions up to `limit`. */
export function trimVersionsToLimit(
  versions: readonly WarTextAreaVersion[],
  limit = DEFAULT_MAX_VERSIONS,
): WarTextAreaVersion[] {
  const safeLimit = Math.max(1, Math.floor(limit));
  if (versions.length <= safeLimit) return [...versions];
  return versions.slice(versions.length - safeLimit);
}

/** Applies a remote edit while preserving the local caret/selection as stably as possible. */
export function applyRemoteEditToText(
  currentValue: string,
  selStart: number,
  selEnd: number,
  change: WarTextAreaRemoteChange,
): {
  value: string;
  selectionStart: number;
  selectionEnd: number;
  appliedStart: number;
  appliedEnd: number;
  insertedLength: number;
} {
  const safeSelStart = clampSelectionIndex(selStart, currentValue.length);
  const safeSelEnd = Math.max(
    safeSelStart,
    clampSelectionIndex(selEnd, currentValue.length),
  );

  if (typeof change.value === 'string') {
    const nextValue = change.value;
    const { start, oldEnd, newEnd, delta } = computeTextEditDelta(
      currentValue,
      nextValue,
    );
    const adjusted = adjustSelectionAroundEdit(
      safeSelStart,
      safeSelEnd,
      start,
      oldEnd,
      newEnd - start,
      delta,
      nextValue.length,
    );
    return {
      value: nextValue,
      selectionStart: adjusted.start,
      selectionEnd: adjusted.end,
      appliedStart: start,
      appliedEnd: oldEnd,
      insertedLength: newEnd - start,
    };
  }

  const start = clampSelectionIndex(change.start, currentValue.length);
  const end = Math.max(start, clampSelectionIndex(change.end, currentValue.length));
  const inserted = change.text ?? '';
  const nextValue =
    currentValue.slice(0, start) + inserted + currentValue.slice(end);
  const delta = inserted.length - (end - start);
  const adjusted = adjustSelectionAroundEdit(
    safeSelStart,
    safeSelEnd,
    start,
    end,
    inserted.length,
    delta,
    nextValue.length,
  );

  return {
    value: nextValue,
    selectionStart: adjusted.start,
    selectionEnd: adjusted.end,
    appliedStart: start,
    appliedEnd: end,
    insertedLength: inserted.length,
  };
}

function adjustSelectionAroundEdit(
  selStart: number,
  selEnd: number,
  editStart: number,
  editEnd: number,
  insertedLength: number,
  delta: number,
  maxLen: number,
): { start: number; end: number } {
  let nextStart = selStart;
  let nextEnd = selEnd;

  if (editEnd <= selStart) {
    nextStart = selStart + delta;
    nextEnd = selEnd + delta;
  } else if (editStart >= selEnd) {
    // Strictly after local selection: keep unchanged.
  } else if (selStart === selEnd) {
    // Collapsed caret inside conflicted range: place at end of remote insertion if caret was after editStart.
    nextStart = editStart + insertedLength;
    nextEnd = nextStart;
  } else {
    // Non-collapsed selection overlapping edit.
    nextStart = selStart <= editStart ? selStart : editStart + insertedLength;
    nextEnd = selEnd >= editEnd ? selEnd + delta : editStart + insertedLength;
  }

  nextStart = clampSelectionIndex(nextStart, maxLen);
  nextEnd = Math.max(nextStart, clampSelectionIndex(nextEnd, maxLen));
  return { start: nextStart, end: nextEnd };
}

/** Builds backdrop segments containing remote cursor flags and selection highlights. */
export function buildRemoteCursorSegments(
  text: string,
  cursors: readonly WarTextAreaRemoteCursor[],
): WarTextAreaCursorSegment[] {
  const normalized = cursors.map((c) => {
    const idx = clampSelectionIndex(c.index, text.length);
    const end =
      c.selectionEnd !== undefined
        ? Math.max(idx, clampSelectionIndex(c.selectionEnd, text.length))
        : idx;
    return { ...c, index: idx, selectionEnd: end };
  });

  const boundaries = new Set<number>([0, text.length]);
  for (const c of normalized) {
    boundaries.add(c.index);
    boundaries.add(c.selectionEnd);
  }
  const sorted = [...boundaries].sort((a, b) => a - b);
  const segments: WarTextAreaCursorSegment[] = [];

  for (let i = 0; i < sorted.length; i += 1) {
    const pos = sorted[i]!;
    const cursorsAtPos = normalized.filter((c) => c.index === pos);
    const nextPos = sorted[i + 1];
    const segText = nextPos !== undefined ? text.slice(pos, nextPos) : '';
    const selectedBy =
      nextPos !== undefined && nextPos > pos
        ? normalized.filter((c) => c.index <= pos && c.selectionEnd >= nextPos)
        : [];
    if (cursorsAtPos.length > 0 || segText.length > 0) {
      segments.push({
        text: segText,
        cursors: cursorsAtPos,
        selectedBy,
      });
    }
  }
  return segments;
}

/** Resolves tracked and matched mentions into stable IDs while preserving display names. */
export function resolveMentionsFromText(
  text: string,
  tokens: readonly WarTextAreaMentionToken[],
  catalogItems: readonly WarTextAreaMentionItem[],
  triggers: readonly WarTextAreaMentionTrigger[],
): WarTextAreaResolvedMention[] {
  const byId = new Map<string, WarTextAreaMentionItem>();
  for (const item of catalogItems) {
    byId.set(item.id, item);
  }
  for (const trig of triggers) {
    for (const item of trig.items ?? []) {
      if (!byId.has(item.id)) byId.set(item.id, item);
    }
  }
  const allCatalog = [...byId.values()];
  const hasCatalog = allCatalog.length > 0;

  const grouped = new Map<
    string,
    {
      id: string;
      label: string;
      trigger: string;
      text: string;
      occurrences: { start: number; end: number }[];
      renamed?: boolean;
      deleted?: boolean;
      data?: Record<string, unknown>;
    }
  >();

  const occupied: { start: number; end: number }[] = [];

  for (const token of tokens) {
    if (text.slice(token.start, token.end) !== token.text) continue;
    occupied.push({ start: token.start, end: token.end });
    const catalogMatch = byId.get(token.id);
    const renamed = Boolean(catalogMatch && catalogMatch.label !== token.label);
    const deleted = hasCatalog && !catalogMatch;
    const existing = grouped.get(token.id);
    if (existing) {
      existing.occurrences.push({ start: token.start, end: token.end });
    } else {
      grouped.set(token.id, {
        id: token.id,
        label: token.label,
        trigger: token.trigger,
        text: token.text,
        occurrences: [{ start: token.start, end: token.end }],
        ...(renamed ? { renamed: true } : {}),
        ...(deleted ? { deleted: true } : {}),
        ...(catalogMatch?.data ?? token.data
          ? { data: catalogMatch?.data ?? token.data }
          : {}),
      });
    }
  }

  // Also resolve literal trigger+name mentions in text not already tracked by token list.
  if (allCatalog.length > 0 && text.length > 0) {
    const triggerChars =
      triggers.length > 0
        ? triggers.map((t) => t.trigger)
        : ['@', '#'];
    for (const item of allCatalog) {
      const trig = item.trigger ?? triggerChars[0] ?? '@';
      const candidates = [
        `${trig}${item.value ?? item.label}`,
        `${trig}${item.label}`,
      ];
      for (const candidate of new Set(candidates)) {
        if (!candidate || candidate.length <= trig.length) continue;
        let searchFrom = 0;
        while (searchFrom < text.length) {
          const foundAt = text.indexOf(candidate, searchFrom);
          if (foundAt === -1) break;
          const endAt = foundAt + candidate.length;
          const prevChar = foundAt > 0 ? text[foundAt - 1]! : '';
          const nextChar = endAt < text.length ? text[endAt]! : '';
          const validBoundary =
            (!prevChar || /[\s([\]{}"'.,;:]/.test(prevChar)) &&
            (!nextChar || /[\s.,;:!?)\]}'"]/.test(nextChar));
          const overlaps = occupied.some(
            (r) => !(endAt <= r.start || foundAt >= r.end),
          );
          if (validBoundary && !overlaps) {
            occupied.push({ start: foundAt, end: endAt });
            const existing = grouped.get(item.id);
            if (existing) {
              existing.occurrences.push({ start: foundAt, end: endAt });
            } else {
              grouped.set(item.id, {
                id: item.id,
                label: item.label,
                trigger: trig,
                text: candidate,
                occurrences: [{ start: foundAt, end: endAt }],
                ...(item.data ? { data: item.data } : {}),
              });
            }
          }
          searchFrom = endAt;
        }
      }
    }
  }

  return [...grouped.values()].map((entry) => ({
    ...entry,
    occurrences: [...entry.occurrences].sort((a, b) => a.start - b.start),
  }));
}

/** Normalizes line endings to LF, CRLF, or preserves input. */
export function normalizeLineEndings(
  text: string,
  lineEnding: WarTextAreaLineEnding | 'preserve',
): string {
  if (lineEnding === 'preserve') return text;
  const lf = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  return lineEnding === 'crlf' ? lf.replace(/\n/g, '\r\n') : lf;
}

/** Encodes text into bytes using UTF-8, UTF-16LE (with BOM), or ISO-8859-1. */
export function encodeTextBytes(
  text: string,
  encoding: WarTextAreaFileEncoding,
): Uint8Array {
  if (encoding === 'utf-16le') {
    const out = new Uint8Array(2 + text.length * 2);
    out[0] = 0xff;
    out[1] = 0xfe;
    for (let i = 0; i < text.length; i += 1) {
      const code = text.charCodeAt(i);
      out[2 + i * 2] = code & 0xff;
      out[2 + i * 2 + 1] = (code >> 8) & 0xff;
    }
    return out;
  }
  if (encoding === 'iso-8859-1') {
    const out = new Uint8Array(text.length);
    for (let i = 0; i < text.length; i += 1) {
      const code = text.charCodeAt(i);
      out[i] = code <= 0xff ? code : 0x3f;
    }
    return out;
  }
  return new TextEncoder().encode(text);
}

/** Decodes raw bytes using TextDecoder (falling back to UTF-8 if needed). */
export function decodeTextBytes(
  buffer: ArrayBuffer,
  encoding = 'utf-8',
): string {
  const bytes = new Uint8Array(buffer);
  const norm = encoding.trim().toLowerCase();
  const effectiveEncoding =
    norm === 'utf-16' || norm === 'utf-16le'
      ? 'utf-16le'
      : norm === 'latin1' || norm === 'iso-8859-1'
        ? 'iso-8859-1'
        : 'utf-8';
  let text: string;
  if (typeof TextDecoder !== 'undefined') {
    try {
      text = new TextDecoder(effectiveEncoding).decode(bytes);
    } catch {
      text = new TextDecoder('utf-8').decode(bytes);
    }
  } else {
    text = Array.from(bytes, (b) => String.fromCharCode(b)).join('');
  }
  return text.replace(/^\uFEFF/, '');
}

/** Parses stored recent values array safely. */
export function parseRecentValuesStorage(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string');
    }
  } catch {
    // Ignore malformed storage entries.
  }
  return [];
}

/** Prepends a non-empty value deduplicated and capped at `max`. */
export function pushRecentValue(
  list: readonly string[],
  value: string,
  max = DEFAULT_MAX_RECENT_VALUES,
): string[] {
  const trimmed = value.trim();
  if (!trimmed) return [...list];
  const safeMax = Math.max(1, Math.floor(max));
  const next = [value, ...list.filter((item) => item !== value)];
  return next.slice(0, safeMax);
}
