import { afterEach, describe, expect, it, vi } from 'vitest';
import { graphemeLength } from '../listbox/text-normalizer.js';
import {
  applyPaste,
  comboboxAttributes,
  detectPrefix,
  firstStrongDirection,
  isAtLimit,
  LiveAnnouncer,
  physicalSide,
  resolveQueryDirections,
  sanitizePasteText,
  stripControlCharacters,
  truncateGraphemes,
} from './query-input.js';

const FAMILY = '\u{1F468}\u200D\u{1F469}\u200D\u{1F467}\u200D\u{1F466}';

describe('control characters', () => {
  it('strips C0 and C1 control characters', () => {
    expect(stripControlCharacters('a\u0000b\u0007c\u007Fd\u0085e\u009Ff')).toBe(
      'abcdef',
    );
  });

  it('keeps printable text and non-ASCII letters', () => {
    expect(stripControlCharacters('café ñ 日本')).toBe('café ñ 日本');
  });
});

describe('sanitizePasteText', () => {
  it('replaces a run of newlines and tabs with a single space', () => {
    expect(sanitizePasteText('a\n\n\tb')).toBe('a b');
    expect(sanitizePasteText('a\r\nb')).toBe('a b');
    expect(sanitizePasteText('Error\n    at run (a.js:1)')).toBe(
      'Error at run (a.js:1)',
    );
  });

  it('removes control characters after replacing line breaks', () => {
    expect(sanitizePasteText('a\u0007b\nc')).toBe('ab c');
  });

  it('leaves the text unchanged when sanitizing is off', () => {
    expect(sanitizePasteText('a\nb\u0007', false)).toBe('a\nb\u0007');
  });
});

describe('truncateGraphemes', () => {
  it('does not split a surrogate pair', () => {
    expect(truncateGraphemes('\u{1F600}\u{1F600}\u{1F600}', 2)).toBe(
      '\u{1F600}\u{1F600}',
    );
  });

  it('does not split a grapheme cluster', () => {
    expect(truncateGraphemes(`${FAMILY}a`, 1)).toBe(FAMILY);
    expect(truncateGraphemes('e\u0301x', 1)).toBe('e\u0301');
  });

  it('handles limits of zero and above the length', () => {
    expect(truncateGraphemes('abc', 0)).toBe('');
    expect(truncateGraphemes('abc', 10)).toBe('abc');
  });
});

describe('applyPaste', () => {
  const stack = Array.from(
    { length: 10 },
    (_, i) => `    at handler${i} (app.js:${i}:13)`,
  ).join('\n');

  it('turns a multi-line paste into one line truncated at maxLength', () => {
    const result = applyPaste({
      query: '',
      pasted: `TypeError: x is undefined\n${stack}`,
      maxLength: 200,
    });
    expect(result.query).not.toMatch(/[\r\n\t]/);
    expect(graphemeLength(result.query)).toBe(200);
    expect(result.truncated).toBe(true);
    expect(result.limitReached).toBe(true);
  });

  it('reports the reason paste', () => {
    expect(applyPaste({ query: '', pasted: 'a' }).reason).toBe('paste');
  });

  it('replaces the selection and places the caret after the pasted text', () => {
    const result = applyPaste({
      query: 'hello world',
      pasted: 'there',
      selectionStart: 6,
      selectionEnd: 11,
      maxLength: 20,
    });
    expect(result.query).toBe('hello there');
    expect(result.caret).toBe(11);
    expect(result.truncated).toBe(false);
  });

  it('counts the existing text against the limit', () => {
    const result = applyPaste({ query: 'abc', pasted: 'defgh', maxLength: 5 });
    expect(result.query).toBe('abcde');
    expect(result.caret).toBe(5);
  });

  it('never cuts a grapheme at the limit', () => {
    const result = applyPaste({ query: 'a', pasted: `${FAMILY}${FAMILY}`, maxLength: 2 });
    expect(result.query).toBe(`a${FAMILY}`);
  });

  it('keeps existing text when it already exceeds a lowered limit', () => {
    const result = applyPaste({ query: 'abcdef', pasted: 'x', maxLength: 3 });
    expect(result.query).toBe('abcdef');
    expect(result.inserted).toBe('');
  });

  it('does not sanitize when sanitizePaste is false', () => {
    const result = applyPaste({
      query: '',
      pasted: 'a\u0007b',
      sanitizePaste: false,
    });
    expect(result.query).toBe('a\u0007b');
  });

  it('runs the paste hook on the sanitized text', () => {
    const seen: string[] = [];
    const result = applyPaste({
      query: '',
      pasted: 'first second\nthird',
      onPaste: (text) => {
        seen.push(text);
        return text.split(' ')[0];
      },
    });
    expect(seen).toEqual(['first second third']);
    expect(result.query).toBe('first');
  });

  it('keeps the text when the hook returns nothing', () => {
    const result = applyPaste({ query: '', pasted: 'abc', onPaste: () => undefined });
    expect(result.query).toBe('abc');
  });

  it('activates a mode from a prefixed paste', () => {
    const prefixes = ['>', '@', '#', ':'];
    expect(applyPaste({ query: '', pasted: '>git push', prefixes }).prefix).toBe('>');
    expect(applyPaste({ query: '', pasted: ':42', prefixes }).prefix).toBe(':');
    expect(applyPaste({ query: 'x', pasted: '>y', prefixes }).prefix).toBeUndefined();
  });
});

describe('isAtLimit', () => {
  it('measures graphemes', () => {
    expect(isAtLimit(FAMILY, 1)).toBe(true);
    expect(isAtLimit('ab', 3)).toBe(false);
    expect(isAtLimit('ab', undefined)).toBe(false);
  });
});

describe('detectPrefix', () => {
  it('uses the longest matching prefix and ignores empty ones', () => {
    expect(detectPrefix('>>x', ['>', '>>'])).toBe('>>');
    expect(detectPrefix('>x', ['>', '>>'])).toBe('>');
    expect(detectPrefix('x', ['>', ''])).toBeUndefined();
  });

  it('uses the logical index with right-to-left text', () => {
    expect(detectPrefix('> مرحبا git', ['>', ':'])).toBe('>');
    expect(detectPrefix(':١٢', ['>', ':'])).toBe(':');
    expect(detectPrefix('مرحبا >', ['>'])).toBeUndefined();
  });
});

describe('comboboxAttributes', () => {
  it('sets the combobox contract', () => {
    expect(
      comboboxAttributes({
        listboxId: 'lb',
        expanded: true,
        activeDescendantId: 'lb-opt-2',
        ariaLabel: 'Commands',
      }),
    ).toEqual({
      role: 'combobox',
      'aria-expanded': 'true',
      'aria-controls': 'lb',
      'aria-autocomplete': 'list',
      'aria-activedescendant': 'lb-opt-2',
      'aria-label': 'Commands',
    });
  });

  it('omits aria-activedescendant when collapsed or without a highlight', () => {
    const collapsed = comboboxAttributes({
      listboxId: 'lb',
      expanded: false,
      activeDescendantId: 'lb-opt-0',
    });
    expect(collapsed['aria-expanded']).toBe('false');
    expect(collapsed).not.toHaveProperty('aria-activedescendant');
    expect(
      comboboxAttributes({ listboxId: 'lb', expanded: true }),
    ).not.toHaveProperty('aria-activedescendant');
  });

  it('supports aria-labelledby', () => {
    expect(
      comboboxAttributes({ listboxId: 'lb', expanded: true, ariaLabelledBy: 'title' })[
        'aria-labelledby'
      ],
    ).toBe('title');
  });
});

describe('LiveAnnouncer', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  function setup(extra: Partial<ConstructorParameters<typeof LiveAnnouncer>[0]> = {}) {
    vi.useFakeTimers();
    const out: string[] = [];
    const announcer = new LiveAnnouncer({
      announcementDelayMs: 100,
      onAnnounce: (text) => out.push(text),
      ...extra,
    });
    return { out, announcer };
  }

  it('emits one count announcement after the search settles', () => {
    const { out, announcer } = setup();
    announcer.queue({ type: 'results', count: 3 });
    vi.advanceTimersByTime(60);
    announcer.queue({ type: 'results', count: 12 });
    vi.advanceTimersByTime(99);
    expect(out).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(out).toEqual(['12 results']);
    vi.advanceTimersByTime(1000);
    expect(out).toHaveLength(1);
  });

  it('announces zero and one result', () => {
    const { out, announcer } = setup();
    announcer.queue({ type: 'results', count: 0 });
    vi.advanceTimersByTime(100);
    announcer.queue({ type: 'results', count: 1 });
    vi.advanceTimersByTime(100);
    expect(out).toEqual(['No results', '1 result']);
  });

  it('combines mode and results into one announcement', () => {
    const { out, announcer } = setup();
    announcer.queue({ type: 'mode', mode: 'Commands' });
    announcer.queue({ type: 'results', count: 4 });
    vi.advanceTimersByTime(100);
    expect(out).toEqual(['Commands mode. 4 results']);
  });

  it('lets results replace loading and ignores loading finished', () => {
    const { out, announcer } = setup();
    announcer.queue({ type: 'loading', loading: true });
    announcer.queue({ type: 'results', count: 2 });
    vi.advanceTimersByTime(100);
    expect(out).toEqual(['2 results']);
    announcer.queue({ type: 'loading', loading: true });
    announcer.queue({ type: 'loading', loading: false });
    vi.advanceTimersByTime(100);
    expect(out).toHaveLength(1);
  });

  it('announces loading when nothing else is pending', () => {
    const { out, announcer } = setup();
    announcer.queue({ type: 'loading', loading: true });
    vi.advanceTimersByTime(100);
    expect(out).toEqual(['Loading']);
  });

  it('cancels pending announcements', () => {
    const { out, announcer } = setup();
    announcer.queue({ type: 'results', count: 5 });
    announcer.cancel();
    vi.advanceTimersByTime(1000);
    expect(out).toEqual([]);
  });

  it('announces the limit once until it is cleared', () => {
    const { out, announcer } = setup();
    announcer.queue({ type: 'limit', maxLength: 200 });
    vi.advanceTimersByTime(100);
    announcer.queue({ type: 'limit', maxLength: 200 });
    vi.advanceTimersByTime(100);
    expect(out).toEqual(['200 character limit reached']);
    announcer.clearLimit();
    announcer.queue({ type: 'limit', maxLength: 200 });
    vi.advanceTimersByTime(100);
    expect(out).toHaveLength(2);
  });

  it('lets getAnnouncement localize, fall back or skip', () => {
    const { out, announcer } = setup({
      getAnnouncement: (a) => {
        if (a.type === 'results') return `Encontrados ${a.count}`;
        if (a.type === 'mode') return '';
        return undefined;
      },
    });
    announcer.queue({ type: 'results', count: 7 });
    announcer.queue({ type: 'mode', mode: 'x' });
    vi.advanceTimersByTime(100);
    expect(out).toEqual(['Encontrados 7']);
    announcer.queue({ type: 'loading', loading: true });
    vi.advanceTimersByTime(100);
    expect(out[1]).toBe('Loading');
  });

  it('does nothing when announce is false', () => {
    const { out, announcer } = setup({ announce: false });
    announcer.queue({ type: 'results', count: 1 });
    vi.advanceTimersByTime(1000);
    expect(out).toEqual([]);
  });
});

describe('firstStrongDirection', () => {
  it('uses the first strong character', () => {
    expect(firstStrongDirection('שלום git')).toBe('rtl');
    expect(firstStrongDirection('git مرحبا')).toBe('ltr');
    expect(firstStrongDirection('> مرحبا git')).toBe('rtl');
  });

  it('skips neutral characters such as digits and prefixes', () => {
    expect(firstStrongDirection('123')).toBeUndefined();
    expect(firstStrongDirection(':12')).toBeUndefined();
    expect(firstStrongDirection('12 مرحبا')).toBe('rtl');
    expect(firstStrongDirection('')).toBeUndefined();
  });

  it('honors explicit direction marks', () => {
    expect(firstStrongDirection('\u200Fabc')).toBe('rtl');
    expect(firstStrongDirection('\u200E\u05D0')).toBe('ltr');
  });
});

describe('resolveQueryDirections', () => {
  it('defaults to the inherited direction', () => {
    expect(resolveQueryDirections()).toEqual({ dir: 'ltr', inputDir: 'ltr' });
    expect(resolveQueryDirections({ inherited: 'rtl' })).toEqual({
      dir: 'rtl',
      inputDir: 'rtl',
    });
  });

  it('uses an explicit dir for the layout and the input', () => {
    expect(resolveQueryDirections({ dir: 'rtl' })).toEqual({
      dir: 'rtl',
      inputDir: 'rtl',
    });
  });

  it('resolves auto from the first strong character of the query', () => {
    expect(
      resolveQueryDirections({ dir: 'ltr', inputDir: 'auto', query: 'مرحبا git' }),
    ).toEqual({ dir: 'ltr', inputDir: 'rtl' });
    expect(
      resolveQueryDirections({ dir: 'rtl', inputDir: 'auto', query: 'git push' }),
    ).toEqual({ dir: 'rtl', inputDir: 'ltr' });
  });

  it('falls back to the layout for a neutral query', () => {
    expect(
      resolveQueryDirections({ dir: 'rtl', inputDir: 'auto', query: ':12' }).inputDir,
    ).toBe('rtl');
  });

  it('resolves an auto layout from the placeholder', () => {
    expect(resolveQueryDirections({ dir: 'auto', placeholder: 'ابحث' }).dir).toBe('rtl');
    expect(
      resolveQueryDirections({ dir: 'auto', placeholder: '12', inherited: 'rtl' }).dir,
    ).toBe('rtl');
  });
});

describe('physicalSide', () => {
  it('mirrors start and end under rtl', () => {
    expect(physicalSide('start', 'ltr')).toBe('left');
    expect(physicalSide('end', 'ltr')).toBe('right');
    expect(physicalSide('start', 'rtl')).toBe('right');
    expect(physicalSide('end', 'rtl')).toBe('left');
  });
});