/**
 * Framework-free helpers for the command palette query input (COMM-A03-F22, F23, F24):
 * paste sanitization with grapheme-safe length limits, the ARIA combobox attribute matrix with
 * rate-limited live announcements, and direction resolution for right-to-left and mixed text.
 */
import { graphemeLength } from '../listbox/text-normalizer.js';

// ---------------------------------------------------------------------------------------------
// F22: max length and paste sanitization
// ---------------------------------------------------------------------------------------------

type SegmenterConstructor = new (
  locale?: string,
  options?: { granularity: 'grapheme' },
) => { segment(text: string): Iterable<{ segment: string }> };

/** Splits text into user-perceived characters (grapheme clusters). */
export function splitGraphemes(text: string): string[] {
  const Segmenter = (Intl as unknown as { Segmenter?: SegmenterConstructor })
    .Segmenter;
  if (!Segmenter) return Array.from(text);
  return Array.from(
    new Segmenter(undefined, { granularity: 'grapheme' }).segment(text),
    (part) => part.segment,
  );
}

/** Keeps at most `max` graphemes. Never splits a surrogate pair or a grapheme cluster. */
export function truncateGraphemes(text: string, max: number): string {
  if (max <= 0) return '';
  // A grapheme has at least one UTF-16 unit, so short strings cannot exceed the limit.
  if (text.length <= max) return text;
  const parts = splitGraphemes(text);
  return parts.length <= max ? text : parts.slice(0, max).join('');
}

/** Returns a usable limit, or `undefined` when `maxLength` is missing, negative or infinite. */
export function normalizeMaxLength(
  maxLength: number | undefined,
): number | undefined {
  if (maxLength === undefined || !Number.isFinite(maxLength) || maxLength < 0) {
    return undefined;
  }
  return Math.floor(maxLength);
}

/** `true` when the query has reached the limit, measured in graphemes. */
export function isAtLimit(query: string, maxLength: number | undefined): boolean {
  const max = normalizeMaxLength(maxLength);
  return max !== undefined && graphemeLength(query) >= max;
}

// A run of line breaks and tabs, with the blanks around it, becomes one space.
const BREAKS = /[ ]*[\r\n\t\u2028\u2029]\s*/g;
// C0 (U+0000-U+001F) and C1 (U+007F-U+009F, including DEL) control characters.
// eslint-disable-next-line no-control-regex
const CONTROLS = /[\u0000-\u001F\u007F-\u009F]/g;

/** Removes C0 and C1 control characters. */
export function stripControlCharacters(text: string): string {
  return text.replace(CONTROLS, '');
}

/**
 * Makes pasted text safe for a single-line input: line breaks and tabs become one space, then
 * C0 and C1 control characters are removed. With `sanitize` set to `false` the text is unchanged.
 */
export function sanitizePasteText(text: string, sanitize = true): string {
  if (!sanitize) return text;
  return stripControlCharacters(text.replace(BREAKS, ' '));
}

export interface PasteContext {
  /** The query before the paste. */
  query: string;
  selectionStart: number;
  selectionEnd: number;
}

/**
 * Transforms pasted text. It receives the text after sanitization. Return a string to replace the
 * text; any other return value keeps it.
 */
export type PasteHook = (
  text: string,
  context: PasteContext,
) => string | null | undefined | void;

export interface PasteOptions {
  query: string;
  /** The clipboard text. */
  pasted: string;
  /** UTF-16 offsets, as reported by the input element. Default: append at the end. */
  selectionStart?: number | undefined;
  selectionEnd?: number | undefined;
  /** Maximum length in graphemes. */
  maxLength?: number | undefined;
  /** Default `true`. */
  sanitizePaste?: boolean | undefined;
  onPaste?: PasteHook | undefined;
  /** Mode prefixes such as `>`, `@`, `#` and `:`. */
  prefixes?: readonly string[] | undefined;
}

export interface PasteResult {
  query: string;
  /** UTF-16 caret offset after the pasted text. */
  caret: number;
  inserted: string;
  /** The pasted text was shortened to respect `maxLength`. */
  truncated: boolean;
  /** The new query is at `maxLength`. */
  limitReached: boolean;
  /** The reason to report in `onQueryChange`. */
  reason: 'paste';
  /** The mode prefix at logical index 0 of the new query, if any. */
  prefix: string | undefined;
}

function clampOffset(value: number, max: number): number {
  return Number.isFinite(value) ? Math.min(Math.max(0, Math.trunc(value)), max) : max;
}

/** The longest prefix that the query starts with, by logical string index. */
export function detectPrefix(
  query: string,
  prefixes: readonly string[],
): string | undefined {
  let found: string | undefined;
  for (const prefix of prefixes) {
    if (
      prefix !== '' &&
      query.startsWith(prefix) &&
      (found === undefined || prefix.length > found.length)
    ) {
      found = prefix;
    }
  }
  return found;
}

/** Inserts pasted text into the query: sanitize, run the hook, then cap at `maxLength`. */
export function applyPaste(options: PasteOptions): PasteResult {
  const { query } = options;
  const start = clampOffset(options.selectionStart ?? query.length, query.length);
  const end = clampOffset(options.selectionEnd ?? start, query.length);
  const from = Math.min(start, end);
  const to = Math.max(start, end);
  const before = query.slice(0, from);
  const after = query.slice(to);
  const sanitize = options.sanitizePaste !== false;

  let text = sanitizePasteText(options.pasted, sanitize);
  const transformed = options.onPaste?.(text, {
    query,
    selectionStart: from,
    selectionEnd: to,
  });
  if (typeof transformed === 'string') {
    text = sanitizePasteText(transformed, sanitize);
  }

  const max = normalizeMaxLength(options.maxLength);
  const room =
    max === undefined
      ? Infinity
      : Math.max(0, max - graphemeLength(before) - graphemeLength(after));
  const inserted = room === Infinity ? text : truncateGraphemes(text, room);
  const next = before + inserted + after;
  return {
    query: next,
    caret: before.length + inserted.length,
    inserted,
    truncated: inserted !== text,
    limitReached: isAtLimit(next, max),
    reason: 'paste',
    prefix: detectPrefix(next, options.prefixes ?? []),
  };
}

// ---------------------------------------------------------------------------------------------
// F23: ARIA combobox wiring and live announcements
// ---------------------------------------------------------------------------------------------

export interface ComboboxAriaOptions {
  /** `id` of the results listbox. */
  listboxId: string;
  expanded: boolean;
  /** `id` of the highlighted option. */
  activeDescendantId?: string | null | undefined;
  ariaLabel?: string | undefined;
  ariaLabelledBy?: string | undefined;
}

/** The attributes the query input needs to be a combobox that controls the results listbox. */
export function comboboxAttributes(
  options: ComboboxAriaOptions,
): Record<string, string> {
  const attributes: Record<string, string> = {
    role: 'combobox',
    'aria-expanded': String(options.expanded),
    'aria-controls': options.listboxId,
    'aria-autocomplete': 'list',
  };
  if (options.expanded && options.activeDescendantId) {
    attributes['aria-activedescendant'] = options.activeDescendantId;
  }
  if (options.ariaLabel) attributes['aria-label'] = options.ariaLabel;
  if (options.ariaLabelledBy) {
    attributes['aria-labelledby'] = options.ariaLabelledBy;
  }
  return attributes;
}

export type Announcement =
  | { type: 'results'; count: number }
  | { type: 'mode'; mode: string | null }
  | { type: 'loading'; loading: boolean }
  | { type: 'limit'; maxLength: number };

/** The English message for an announcement. Empty text means nothing is announced. */
export function defaultAnnouncement(announcement: Announcement): string {
  switch (announcement.type) {
    case 'results':
      if (announcement.count === 0) return 'No results';
      return announcement.count === 1
        ? '1 result'
        : `${announcement.count} results`;
    case 'mode':
      return announcement.mode === null
        ? 'Search mode'
        : `${announcement.mode} mode`;
    case 'loading':
      return announcement.loading ? 'Loading' : '';
    case 'limit':
      return `${announcement.maxLength} character limit reached`;
  }
}

export interface AnnouncerOptions {
  /** Receives the text to write into the polite live region. */
  onAnnounce: (text: string) => void;
  /** Set to `false` to disable all announcements. Default `true`. */
  announce?: boolean | undefined;
  /** Quiet time after the last queued announcement before it is emitted. Default 300. */
  announcementDelayMs?: number | undefined;
  /** Overrides or localizes the text. Return `null` or `undefined` for the default, `''` to skip. */
  getAnnouncement?:
    | ((
        announcement: Announcement,
        defaultText: string,
      ) => string | null | undefined)
    | undefined;
}

const DEFAULT_DELAY_MS = 300;

/**
 * Collects announcements and emits them once the search has settled: every queued message waits
 * `announcementDelayMs`, a newer message of the same kind replaces an older one, and everything
 * that is still pending is emitted as one text. The limit message is announced once until
 * `clearLimit()` is called.
 */
export class LiveAnnouncer {
  private readonly pending = new Map<Announcement['type'], Announcement>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private limitAnnounced = false;

  constructor(private readonly options: AnnouncerOptions) {}

  queue(announcement: Announcement): void {
    if (this.options.announce === false) return;
    if (announcement.type === 'limit' && this.limitAnnounced) return;
    // Results and loading describe the same moment: the newer one wins.
    if (announcement.type === 'results') this.pending.delete('loading');
    if (announcement.type === 'loading') {
      this.pending.delete('loading');
      if (!announcement.loading) return this.reschedule();
      this.pending.delete('results');
    }
    this.pending.delete(announcement.type);
    this.pending.set(announcement.type, announcement);
    this.reschedule();
  }

  /** Drops everything pending, for example because the palette closed. */
  cancel(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    this.pending.clear();
  }

  /** The query dropped below the limit: the limit message may be announced again. */
  clearLimit(): void {
    this.limitAnnounced = false;
    this.pending.delete('limit');
  }

  private reschedule(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    if (this.pending.size === 0) return;
    const wanted = this.options.announcementDelayMs;
    const delay =
      wanted === undefined || !Number.isFinite(wanted)
        ? DEFAULT_DELAY_MS
        : Math.max(0, wanted);
    this.timer = setTimeout(() => this.flush(), delay);
  }

  private flush(): void {
    this.timer = undefined;
    const texts: string[] = [];
    for (const announcement of this.pending.values()) {
      const fallback = defaultAnnouncement(announcement);
      const text =
        this.options.getAnnouncement?.(announcement, fallback) ?? fallback;
      if (announcement.type === 'limit') this.limitAnnounced = true;
      if (text !== '') texts.push(text);
    }
    this.pending.clear();
    if (texts.length > 0) this.options.onAnnounce(texts.join('. '));
  }
}

// ---------------------------------------------------------------------------------------------
// F24: RTL and bidirectional query input
// ---------------------------------------------------------------------------------------------

export type Direction = 'ltr' | 'rtl';
export type DirectionSetting = Direction | 'auto';

const RTL_CHARACTER =
  /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF\u{10800}-\u{10FFF}\u{1E800}-\u{1EFFF}]/u;

/**
 * Direction of the first strong character, or `undefined` when there is none. Digits,
 * punctuation and mode prefixes such as `>` or `:` are neutral and skipped.
 */
export function firstStrongDirection(text: string): Direction | undefined {
  for (const char of text) {
    if (char === '\u200F' || char === '\u061C') return 'rtl';
    if (char === '\u200E') return 'ltr';
    if (!/\p{L}/u.test(char)) continue;
    return RTL_CHARACTER.test(char) ? 'rtl' : 'ltr';
  }
  return undefined;
}

export interface QueryDirectionOptions {
  /** Layout direction. `auto` follows the placeholder. Default: `inherited`. */
  dir?: DirectionSetting | undefined;
  /** Text direction of the input. `auto` follows the query. Default: the layout direction. */
  inputDir?: DirectionSetting | undefined;
  query?: string | undefined;
  placeholder?: string | undefined;
  /** Direction of the surrounding page. Default `ltr`. */
  inherited?: Direction | undefined;
}

export interface QueryDirections {
  dir: Direction;
  inputDir: Direction;
}

/** Resolves the layout direction (adornments, chips) and the input text direction. */
export function resolveQueryDirections(
  options: QueryDirectionOptions = {},
): QueryDirections {
  const inherited = options.inherited ?? 'ltr';
  const placeholder = options.placeholder ?? '';
  const dir =
    options.dir === undefined
      ? inherited
      : options.dir === 'auto'
        ? (firstStrongDirection(placeholder) ?? inherited)
        : options.dir;
  const inputDir =
    options.inputDir === undefined
      ? dir
      : options.inputDir === 'auto'
        ? (firstStrongDirection(options.query ?? '') ??
          firstStrongDirection(placeholder) ??
          dir)
        : options.inputDir;
  return { dir, inputDir };
}

/** The physical side that a logical `start` or `end` is on. */
export function physicalSide(
  side: 'start' | 'end',
  dir: Direction,
): 'left' | 'right' {
  return (side === 'start') === (dir === 'ltr') ? 'left' : 'right';
}