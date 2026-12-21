import { monthNames, dayPeriods, matchMeridiem } from './format.js';
import type { SegmentEditorHost } from './segments-host.js';

/**
   * Types one character into the active segment. Returns what happened so the caller can
   * announce, advance focus and emit events.
   */
export function type(host: SegmentEditorHost, char: string): {
    changed: boolean;
    advanced: boolean;
    rejected: boolean;
  } {
    const s = host.activeSegment;
    if (!s || s.literal || !s.kind)
      return { changed: false, advanced: false, rejected: true };
    if (s.kind === 'period') return typePeriod(host, char);
    if (s.kind === 'monthName') return typeName(host, char);
    if (!/^\d$/.test(char)) {
      const advanced = host.buffer !== '' && host.move(1);
      return { changed: false, advanced, rejected: !advanced };
    }
    let next = host.buffer + char;
    if (next.length > s.digits || Number(next) > s.max) next = char;
    host.buffer = next;
    const n = Number(next);
    const done = next.length >= s.digits || n * 10 > s.max;
    if (n < s.min && !(s.kind === 'year' && s.token === 'yyyy')) {
      if (done) {
        host.buffer = '';
        return { changed: false, advanced: false, rejected: true };
      }
      delete host.values[s.kind];
      return { changed: false, advanced: false, rejected: false };
    }
    host.values[s.kind] =
      s.kind === 'year' && s.token === 'yy' ? twoDigit(host, n) : n;
    let advanced = false;
    if (done && host.options.autoAdvance !== false) {
      advanced = host.move(1);
      if (!advanced) host.buffer = '';
    }
    return { changed: true, advanced, rejected: false };
  }

export function twoDigit(host: SegmentEditorHost, n: number): number {
    return host.options.expandYear?.(n) ?? n;
  }

export function typePeriod(host: SegmentEditorHost, char: string): {
    changed: boolean;
    advanced: boolean;
    rejected: boolean;
  } {
    const names = dayPeriods(host.options.locale, host.options.meridiemLabels);
    const c = char.toLowerCase();
    const named = matchMeridiem(char, host.options.locale, {
      ...(host.options.meridiemLabels
        ? { meridiemLabels: host.options.meridiemLabels }
        : {}),
      ...(host.options.meridiemAliases
        ? { meridiemAliases: host.options.meridiemAliases }
        : {}),
    });
    if (named === 'am') host.values.period = 0;
    else if (named === 'pm') host.values.period = 1;
    else if (c === names.am.charAt(0).toLowerCase() || c === 'a')
      host.values.period = 0;
    else if (c === names.pm.charAt(0).toLowerCase() || c === 'p')
      host.values.period = 1;
    else return { changed: false, advanced: false, rejected: true };
    const advanced = host.options.autoAdvance !== false && host.move(1);
    return { changed: true, advanced, rejected: false };
  }

export function typeName(host: SegmentEditorHost, char: string): {
    changed: boolean;
    advanced: boolean;
    rejected: boolean;
  } {
    if (!/^\p{L}$/u.test(char))
      return { changed: false, advanced: false, rejected: true };
    host.letters += char.toLowerCase();
    const names = monthNames(host.options.locale, 'long').map((n) =>
      n.toLowerCase(),
    );
    let matches = names.flatMap((n, i) =>
      n.startsWith(host.letters) ? [i] : [],
    );
    if (matches.length === 0) {
      host.letters = char.toLowerCase();
      matches = names.flatMap((n, i) =>
        n.startsWith(host.letters) ? [i] : [],
      );
    }
    if (matches.length === 0)
      return { changed: false, advanced: false, rejected: true };
    host.values.monthName = (matches[0] ?? 0) + 1;
    const advanced =
      matches.length === 1 &&
      host.options.autoAdvance !== false &&
      host.move(1);
    return { changed: true, advanced, rejected: false };
  }

/** Backspace: empties the active segment; on an empty one it moves to the previous. */
export function backspace(host: SegmentEditorHost): 'cleared' | 'moved' | 'none' {
    const kind = host.activeSegment?.kind;
    if (kind && host.values[kind] !== undefined) {
      delete host.values[kind];
      host.buffer = '';
      host.letters = '';
      return 'cleared';
    }
    return host.move(-1) ? 'moved' : 'none';
  }
