/** Finds a query in the text runs of a page. */
import { normalizeText } from '@warlockcode/warui-core/listbox/text-normalizer';
import type {
  WarPdfViewerSearchOptions,
  WarPdfViewerTextRun,
} from './pdf-viewer-types.js';

/** The part of one run covered by a match. */
export interface MatchPart {
  run: number;
  start: number;
  end: number;
}

const WORD = /[\p{L}\p{N}_]/u;

/** The text of a page and, for each character, the run and offset it came from. */
export function getJoinedText(runs: readonly WarPdfViewerTextRun[]): {
  text: string;
  origin: [number, number][];
} {
  let text = '';
  const origin: [number, number][] = [];
  runs.forEach((run, index) => {
    for (let at = 0; at < run.text.length; at++) origin.push([index, at]);
    text += run.text;
    if (!run.endsLine) return;
    origin.push([-1, 0]);
    text += ' ';
  });
  return { text, origin };
}

/** Folds case and accents unless the reader asked to match case. */
function getFolded(text: string, options: WarPdfViewerSearchOptions) {
  return normalizeText(text, {
    caseSensitive: options.matchCase === true,
    ignoreDiacritics: options.matchCase !== true,
    trim: false,
  });
}

/** Splits a range of the joined text into one part per run. */
function getParts(
  origin: readonly [number, number][],
  start: number,
  end: number,
): MatchPart[] {
  const parts: MatchPart[] = [];
  for (let at = start; at < end; at++) {
    const [run, offset] = origin[at]!;
    if (run < 0) continue;
    const last = parts.at(-1);
    if (last?.run === run) last.end = offset + 1;
    else parts.push({ run, start: offset, end: offset + 1 });
  }
  return parts;
}

/** Every match on a page, each as the run parts it covers. */
export function getMatches(
  runs: readonly WarPdfViewerTextRun[],
  query: string,
  options: WarPdfViewerSearchOptions = {},
): MatchPart[][] {
  const needle = getFolded(query, options).text;
  if (!needle.trim()) return [];
  const { text, origin } = getJoinedText(runs);
  const hay = getFolded(text, options);
  const found: MatchPart[][] = [];
  let at = hay.text.indexOf(needle);
  while (at >= 0) {
    const start = hay.starts[at]!;
    const end = hay.ends[at + needle.length - 1]!;
    const isWord =
      !options.wholeWord ||
      (!WORD.test(text[start - 1] ?? '') && !WORD.test(text[end] ?? ''));
    if (isWord) found.push(getParts(origin, start, end));
    at = hay.text.indexOf(needle, at + (isWord ? needle.length : 1));
  }
  return found;
}
