import type {
  TypographyReplacement,
  WarTextAreaShortcutDoc,
} from './text-area-editing-types.js';

/** Returns locale-appropriate opening/closing quote characters. */
export function getTypographyQuotePair(locale: string): {
  doubleOpen: string;
  doubleClose: string;
  singleOpen: string;
  singleClose: string;
} {
  const base = locale.split('-')[0]?.toLowerCase() ?? 'en';
  if (base === 'es' || base === 'fr') {
    return {
      doubleOpen: '«',
      doubleClose: '»',
      singleOpen: '‘',
      singleClose: '’',
    };
  }
  if (base === 'de') {
    return {
      doubleOpen: '„',
      doubleClose: '“',
      singleOpen: '‚',
      singleClose: '‘',
    };
  }
  return {
    doubleOpen: '“',
    doubleClose: '”',
    singleOpen: '‘',
    singleClose: '’',
  };
}

/** Replaces a typed straight quote with the opening or closing quote of the locale. */
function applySmartQuote(
  typed: '"' | "'",
  before: string,
  after: string,
  caret: number,
  locale: string,
): TypographyReplacement {
  const quotes = getTypographyQuotePair(locale);
  const isOpening =
    before.length === 0 || /[\s([{\-\u2013\u2014]/.test(before.at(-1)!);
  const isDouble = typed === '"';
  const replaced = isOpening
    ? (isDouble ? quotes.doubleOpen : quotes.singleOpen)
    : (isDouble ? quotes.doubleClose : quotes.singleClose);
  return {
    text: `${before}${replaced}${after}`,
    caret,
    start: caret - 1,
    original: typed,
    replaced,
  };
}

/** Applies smart quote and dash/ellipsis replacements for a single typed character. */
export function applySmartTypography(
  prevText: string,
  nextText: string,
  caret: number,
  locale: string,
): TypographyReplacement | undefined {
  if (nextText.length !== prevText.length + 1 || caret < 1 || caret > nextText.length) {
    return undefined;
  }
  const typed = nextText[caret - 1];
  const before = nextText.slice(0, caret - 1);
  const after = nextText.slice(caret);

  if (typed === '"' || typed === "'") {
    return applySmartQuote(typed, before, after, caret, locale);
  }

  if (typed === '-' && before.endsWith('-')) {
    const start = caret - 2;
    return {
      text: `${nextText.slice(0, start)}—${after}`,
      caret: start + 1,
      start,
      original: '--',
      replaced: '—',
    };
  }

  if (typed === '.' && before.endsWith('..')) {
    const start = caret - 3;
    return {
      text: `${nextText.slice(0, start)}…${after}`,
      caret: start + 1,
      start,
      original: '...',
      replaced: '…',
    };
  }

  return undefined;
}

/** Parses an `accept` string (e.g. `.txt,.md,text/plain`) into normalized tokens. */
export function parseAcceptTokens(accept: string): string[] {
  return accept
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
}

/** Validates whether a dropped or selected file matches `acceptFiles`. */
export function isAcceptedDropFile(
  file: { name: string; type: string },
  accept: string,
): boolean {
  const tokens = parseAcceptTokens(accept);
  if (tokens.length === 0) return false;
  const fileName = file.name.toLowerCase();
  const mime = file.type.toLowerCase();

  return tokens.some((token) => {
    if (token === '*/*') return true;
    if (token.startsWith('.')) return fileName.endsWith(token);
    if (token.endsWith('/*')) {
      const prefix = token.slice(0, token.length - 1);
      return mime.startsWith(prefix);
    }
    return mime === token;
  });
}

/** Formats byte counts into a compact readable size string. */
export function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Returns documented quick formatting shortcuts for plain text and markdown. */
export function getFormattingShortcutDocs(): readonly WarTextAreaShortcutDoc[] {
  return [
    { keys: 'Ctrl/Cmd+B', action: 'Wrap selection with **bold**' },
    { keys: 'Ctrl/Cmd+I', action: 'Wrap selection with *italic*' },
    { keys: 'Ctrl/Cmd+E', action: 'Wrap selection with `code`' },
    { keys: 'Ctrl/Cmd+K', action: 'Wrap selection as [link](url)' },
    {
      keys: 'Ctrl/Cmd+Shift+S',
      action: 'Wrap selection with ~~strikethrough~~',
    },
    { keys: 'Ctrl/Cmd+]', action: 'Indent selected lines' },
    { keys: 'Ctrl/Cmd+[', action: 'Outdent selected lines' },
    { keys: 'Enter (in list)', action: 'Continue or exit list item' },
  ];
}
