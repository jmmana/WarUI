import type { PrefixMode } from './prefix-modes.js';

export interface GoToLineTarget {
  line: number;
  column?: number;
}

export interface GoToLineOptions {
  /** Number of lines in the document. */
  lineCount: number;
  /** Accept `line:column`. Default `true`. */
  allowColumn?: boolean;
  /** Accept `+n` and `-n` relative to `currentLine`. Default `false`. */
  allowRelative?: boolean;
  /** Base for relative jumps. Default 1. */
  currentLine?: number;
}

export type GoToLineError =
  | 'syntax'
  | 'range'
  | 'column'
  | 'column-disabled'
  | 'relative-disabled';

export interface GoToLineParse {
  /** `empty`: usage hint only. `invalid`: show the error and block execution. */
  status: 'empty' | 'valid' | 'invalid';
  /** Preview label, usage hint or error text. */
  message: string;
  target?: GoToLineTarget;
  code?: GoToLineError;
}

export interface GoToLineResult {
  id: 'go-to-line';
  label: string;
  target: GoToLineTarget;
}

const DIGIT = /^\p{Nd}$/u;

/**
 * Converts any Unicode decimal digit (Arabic-Indic, full-width, ...) to its ASCII digit. A digit's
 * value is its distance to the start of its block of ten consecutive digits.
 */
export function normalizeDigits(text: string): string {
  const isDigit = (cp: number): boolean => DIGIT.test(String.fromCodePoint(cp));
  return Array.from(text)
    .map((ch) => {
      if (ch >= '0' && ch <= '9') return ch;
      if (!DIGIT.test(ch)) return ch;
      const cp = ch.codePointAt(0) ?? 0;
      let back = 0;
      while (cp - back - 1 > 0 && isDigit(cp - back - 1)) back++;
      return String(back % 10);
    })
    .join('');
}

/**
 * Parses the term after the `:` prefix. Grammar: `[+|-] line [: column]` with ASCII or other
 * Unicode decimal digits; leading zeros are allowed.
 */
export function parseGoToLine(
  term: string,
  options: GoToLineOptions,
): GoToLineParse {
  const lineCount = Math.max(0, Math.floor(options.lineCount));
  const allowColumn = options.allowColumn !== false;
  const allowRelative = options.allowRelative === true;
  const base = options.currentLine ?? 1;
  const bad = (code: GoToLineError, message: string): GoToLineParse => ({
    status: 'invalid',
    message,
    code,
  });
  const text = normalizeDigits(term).trim();
  if (text === '') {
    return {
      status: 'empty',
      message: `Type a line number (1–${lineCount}), for example :120${allowColumn ? ' or :120:8' : ''}`,
    };
  }
  const found = /^([+-])?(\d+)(?::(\d+))?$/.exec(text);
  if (!found) {
    return bad(
      'syntax',
      `Enter a line number${allowColumn ? ' and optional column' : ''}, for example :120${allowColumn ? ':8' : ''}`,
    );
  }
  const sign = found[1];
  const rangeMessage = `Line out of range (1–${lineCount})`;
  if (sign && !allowRelative) {
    return bad(
      'relative-disabled',
      `Relative lines are off. Enter a line number (1–${lineCount})`,
    );
  }
  if (found[3] !== undefined && !allowColumn) {
    return bad('column-disabled', 'Column numbers are not enabled');
  }
  const amount = Number(found[2] ?? '');
  let line = amount;
  if (sign) line = base + (sign === '-' ? -amount : amount);
  if (!Number.isSafeInteger(line) || line < 1 || line > lineCount) {
    return bad('range', rangeMessage);
  }
  let column: number | undefined;
  if (found[3] !== undefined) {
    column = Number(found[3]);
    if (!Number.isSafeInteger(column) || column < 1) {
      return bad('column', 'Column must be 1 or more');
    }
  }
  return {
    status: 'valid',
    message:
      column === undefined
        ? `Go to line ${line}`
        : `Go to line ${line}, column ${column}`,
    target: { line, ...(column === undefined ? {} : { column }) },
    };
}

/** A valid input yields exactly one synthetic result; anything else yields none. */
export function goToLineResults(parse: GoToLineParse): GoToLineResult[] {
  return parse.status === 'valid' && parse.target
    ? [{ id: 'go-to-line', label: parse.message, target: parse.target }]
    : [];
}

/** Runs `onGoToLine` with integer `{ line, column? }`. Invalid or empty input is never executed. */
export function executeGoToLine(
  parse: GoToLineParse,
  onGoToLine: (target: GoToLineTarget) => void,
): boolean {
  if (parse.status !== 'valid' || !parse.target) return false;
  onGoToLine({ ...parse.target });
  return true;
}

/** Whether the input should be marked `aria-invalid="true"`. An empty term is not invalid. */
export function isGoToLineInvalid(parse: GoToLineParse): boolean {
  return parse.status === 'invalid';
}

/** The `:` mode for a {@link PrefixModeRegistry}. Options may be a getter for live controls. */
export function createGoToLineMode(
  options: GoToLineOptions | (() => GoToLineOptions),
): PrefixMode<GoToLineResult> {
  const read = (): GoToLineOptions =>
    typeof options === 'function' ? options() : options;
  return {
    id: 'go-to-line',
    prefix: ':',
    label: 'Go to line',
    description: 'Jump to a line and optional column',
    placeholder: 'Type a line number',
    parse: (term) => parseGoToLine(term, read()),
    validate: (parsed) => {
      const result = parsed as GoToLineParse;
      return result.status === 'invalid' ? result.message : undefined;
    },
  };
}