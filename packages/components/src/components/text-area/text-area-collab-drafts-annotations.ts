import { formatTextAreaDate } from './text-area-i18n-helpers.js';
import { getClampedSelectionIndex } from './text-area-helpers.js';
import {
  DEFAULT_AUTOSAVE_MS,
  type WarTextAreaAnnotation,
  type WarTextAreaAnnotationSegment,
  type WarTextAreaDraftRecord,
} from './text-area-collab-types.js';

/** Normalizes autosave setting into milliseconds or undefined when disabled. */
export function resolveAutosaveInterval(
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
export function getReconciledAnnotations(
  annotations: readonly WarTextAreaAnnotation[],
  prevText: string,
  nextText: string,
): WarTextAreaAnnotation[] {
  if (annotations.length === 0 || prevText === nextText) {
    return [...annotations];
  }
  const {
    start: editStart,
    oldEnd,
    newEnd,
    delta,
  } = computeTextEditDelta(prevText, nextText);
  return annotations.map((ann) => {
    const rawStart = getClampedSelectionIndex(ann.start, prevText.length);
    const rawEnd = Math.max(
      rawStart,
      getClampedSelectionIndex(ann.end, prevText.length),
    );
    let { nextStart, nextEnd } = getShiftedAnnotationRange(rawStart, rawEnd, editStart, oldEnd, delta, newEnd);

    nextStart = getClampedSelectionIndex(nextStart, nextText.length);
    nextEnd = Math.max(
      nextStart,
      getClampedSelectionIndex(nextEnd, nextText.length),
    );
    return {
      ...ann,
      start: nextStart,
      end: nextEnd,
      quote:
        nextEnd > nextStart
          ? nextText.slice(nextStart, nextEnd)
          : (ann.quote ?? ''),
    };
  });
}

/** Moves an annotation range to follow a text edit. */
function getShiftedAnnotationRange(rawStart: number, rawEnd: number, editStart: number, oldEnd: number, delta: number, newEnd: number) {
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
  return { nextStart, nextEnd };
}

/** Splits `text` into non-overlapping backdrop segments tagged with active annotation IDs. */
export function createAnnotationSegments(
  text: string,
  annotations: readonly WarTextAreaAnnotation[],
): WarTextAreaAnnotationSegment[] {
  if (!text) return [];
  const valid = annotations
    .filter((a) => !a.resolved)
    .map((a) => ({
      id: a.id,
      start: getClampedSelectionIndex(a.start, text.length),
      end: getClampedSelectionIndex(a.end, text.length),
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

export { getReconciledAnnotations as reconcileAnnotations };
