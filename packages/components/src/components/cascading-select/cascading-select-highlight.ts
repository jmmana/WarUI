// Matched pieces of a label; only the popup draws them.
import { cascadingSelectNormalize, type CascadingSearchOptions } from './cascading-select-matching.js';

export interface CascadingSegment {
  text: string;
  match: boolean;
}

/** Splits a label into matched and unmatched pieces for highlighting. */
export function getHighlightSegments(
  label: string,
  query: string,
  options: CascadingSearchOptions = {},
): CascadingSegment[] {
  const needle = cascadingSelectNormalize(query.trim(), options);
  if (!needle) return [{ text: label, match: false }];
  const chars = [...label];
  const folded = chars.map((c) => cascadingSelectNormalize(c, options));
  const joined = folded.join('');
  const at = joined.indexOf(needle);
  if (at < 0 || folded.some((c) => c.length !== 1))
    return [{ text: label, match: false }];
  return [
    { text: chars.slice(0, at).join(''), match: false },
    { text: chars.slice(at, at + needle.length).join(''), match: true },
    { text: chars.slice(at + needle.length).join(''), match: false },
  ].filter((part) => part.text);
}

export { getHighlightSegments as cascadingSelectHighlight };
