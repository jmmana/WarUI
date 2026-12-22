import {
  DEFAULT_WORDS_PER_MINUTE,
  type WarTextAreaCountMode,
  utf8Encoder,
} from './text-area-field-types.js';

/** Segments a string into user-perceived grapheme clusters with locale awareness. */
export function getSegmentGraphemes(
  text: string,
  locale = 'en',
): { segment: string; index: number }[] {
  if (!text) return [];
  const SegmenterCtor = Intl.Segmenter;
  if (typeof SegmenterCtor === 'function') {
    const segmenter = new SegmenterCtor(locale || 'en', {
      granularity: 'grapheme',
    });
    return Array.from(segmenter.segment(text), (item) => ({
      segment: item.segment,
      index: item.index,
    }));
  }
  const result: { segment: string; index: number }[] = [];
  let offset = 0;
  for (const cp of text) {
    result.push({ segment: cp, index: offset });
    offset += cp.length;
  }
  return result;
}

/** Counts text length in the specified `countMode`. @exception default-path */
export function computeText(
  text: string,
  mode: WarTextAreaCountMode,
  locale = 'en',
): number {
  if (!text) return 0;
  switch (mode) {
    case 'grapheme':
      return getSegmentGraphemes(text, locale).length;
    case 'codepoint':
      return Array.from(text).length;
    case 'utf16':
      return text.length;
    case 'byte':
      return utf8Encoder.encode(text).length;
  }
}

/** The two halves of a text sliced after a number of units, and where the cut fell. */
type TextUnitSlice = { sliced: string; overflow: string; splitIndex: number };

/** Splits `text` at `maxUnits` according to `countMode` without breaking clusters or surrogates. */
export function getTextByUnits(
  text: string,
  maxUnits: number,
  mode: WarTextAreaCountMode,
  locale = 'en',
): TextUnitSlice {
  if (!text || maxUnits <= 0) {
    return { sliced: '', overflow: text, splitIndex: 0 };
  }

  if (mode === 'grapheme') {
    return getTextByGraphemes(text, maxUnits, locale);
  }

  if (mode === 'codepoint') {
    return getTextByCodepoints(text, maxUnits);
  }

  if (mode === 'utf16') {
    return getTextByUtf16Units(text, maxUnits);
  }

  return getTextByBytes(text, maxUnits, locale);
}

/** Slices text after the given number of grapheme clusters. */
function getTextByGraphemes(text: string, maxUnits: number, locale: string): TextUnitSlice {
  const segments = getSegmentGraphemes(text, locale);
  if (segments.length <= maxUnits) {
    return { sliced: text, overflow: '', splitIndex: text.length };
  }
  const splitIndex = segments[maxUnits]!.index;
  return {
    sliced: text.slice(0, splitIndex),
    overflow: text.slice(splitIndex),
    splitIndex,
  };
}

/** Slices text after the given number of code points. */
function getTextByCodepoints(text: string, maxUnits: number): TextUnitSlice {
  const cps = Array.from(text);
  if (cps.length <= maxUnits) {
    return { sliced: text, overflow: '', splitIndex: text.length };
  }
  const sliced = cps.slice(0, maxUnits).join('');
  return {
    sliced,
    overflow: text.slice(sliced.length),
    splitIndex: sliced.length,
  };
}

/** Slices text after the given number of UTF-16 units without tearing a surrogate pair. */
function getTextByUtf16Units(text: string, maxUnits: number): TextUnitSlice {
  if (text.length <= maxUnits) {
    return { sliced: text, overflow: '', splitIndex: text.length };
  }
  let splitIndex = maxUnits;
  const prev = text.charCodeAt(splitIndex - 1);
  const next = text.charCodeAt(splitIndex);
  if (prev >= 0xd800 && prev <= 0xdbff && next >= 0xdc00 && next <= 0xdfff) {
    splitIndex -= 1;
  }
  return {
    sliced: text.slice(0, splitIndex),
    overflow: text.slice(splitIndex),
    splitIndex,
  };
}

/** Slices text after the given number of UTF-8 bytes along grapheme boundaries. */
function getTextByBytes(text: string, maxUnits: number, locale: string): TextUnitSlice {
  // 'byte': accumulate along grapheme boundaries so multi-byte / cluster glyphs never tear.
  const segments = getSegmentGraphemes(text, locale);
  let byteCount = 0;
  for (const item of segments) {
    const itemBytes = utf8Encoder.encode(item.segment).length;
    if (byteCount + itemBytes > maxUnits) {
      const splitIndex = item.index;
      return {
        sliced: text.slice(0, splitIndex),
        overflow: text.slice(splitIndex),
        splitIndex,
      };
    }
    byteCount += itemBytes;
  }
  return { sliced: text, overflow: '', splitIndex: text.length };
}

/** Counts words with locale-aware segmentation, treating URLs as single words and handling CJK. */
export function computeWords(text: string, locale = 'en'): number {
  if (!text.trim()) return 0;
  let urlCount = 0;
  const withoutUrls = text.replace(/(?:https?:\/\/|www\.)\S+/gi, () => {
    urlCount += 1;
    return ' ';
  });
  if (!withoutUrls.trim()) return urlCount;

  const SegmenterCtor = Intl.Segmenter;
  if (typeof SegmenterCtor === 'function') {
    const segmenter = new SegmenterCtor(locale || 'en', {
      granularity: 'word',
    });
    let segmentWords = 0;
    for (const part of segmenter.segment(withoutUrls)) {
      if (part.isWordLike) segmentWords += 1;
    }
    return urlCount + segmentWords;
  }
  return urlCount + withoutUrls.trim().split(/\s+/).filter(Boolean).length;
}

/** Splits text into logical lines; empty string has zero lines. */
export function parseLines(text: string): string[] {
  if (!text) return [];
  return text.split(/\r\n|\r|\n/);
}

/** Counts logical lines; empty string returns `0`. @exception default-path */
export function computeLines(text: string): number {
  return text.length === 0 ? 0 : parseLines(text).length;
}

/** Estimates reading time bucket from a word count. */
export function computeReadingTime(
  words: number,
  wordsPerMinute = DEFAULT_WORDS_PER_MINUTE,
): { bucket: 'zero' | 'under-one' | 'minutes'; minutes: number } {
  if (words <= 0) return { bucket: 'zero', minutes: 0 };
  if (words < wordsPerMinute) return { bucket: 'under-one', minutes: 1 };
  return {
    bucket: 'minutes',
    minutes: Math.max(1, Math.ceil(words / wordsPerMinute)),
  };
}
