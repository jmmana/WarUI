export type GridPatternFilterMode = 'contains' | 'regex';

export interface GridRegexLimits {
  /** Longest accepted pattern. Default 200. */
  readonly maxLength?: number;
  /** Reject quantified groups that contain quantifiers or alternation. Default true. */
  readonly rejectNestedQuantifiers?: boolean;
  /** Per-run time budget in milliseconds. Default 50. */
  readonly timeBudgetMs?: number;
  /** Most unbounded quantifiers (`*`, `+`, `{n,}`) allowed in a pattern. Default 4. */
  readonly maxUnboundedQuantifiers?: number;
  /** Largest finite repeat bound, as in `{1,1000}`. Default 100. */
  readonly maxRepeat?: number;
}

export interface GridPatternFilterOptions {
  /** Default 'contains', which escapes every metacharacter. */
  readonly mode?: GridPatternFilterMode;
  readonly regex?: GridRegexLimits;
  /** Default true. */
  readonly caseInsensitive?: boolean;
  /** Rows tested between clock checks. Default 500. */
  readonly chunkSize?: number;
  readonly now?: () => number;
  /** Yields to the main thread between chunks. Default setTimeout(0). */
  readonly yieldToMain?: () => Promise<void>;
  readonly onFilterRejected?: (event: GridPatternRejection) => void;
}

export type GridPatternRejectionCode =
  | 'too-long'
  | 'invalid-syntax'
  | 'nested-quantifier'
  | 'quantified-alternation'
  | 'backreference'
  | 'too-many-quantifiers'
  | 'repeat-too-large';

export interface GridPatternRejection {
  readonly code: GridPatternRejectionCode;
  /** Plain text for an aria-describedby error region. */
  readonly message: string;
}

export type GridPatternCompileResult =
  | { readonly ok: true; readonly matches: (text: string) => boolean }
  | ({ readonly ok: false } & GridPatternRejection);

export interface GridPatternFilterRun<TRow> {
  readonly rows: readonly TRow[];
  /** False when the time budget or the signal stopped the run. */
  readonly complete: boolean;
  readonly scanned: number;
  readonly reason?: 'time-budget' | 'aborted';
  /** Plain text guidance for partial results. */
  readonly message?: string;
}

const messages: Record<GridPatternRejectionCode, string> = {
  'too-long': 'The pattern is too long.',
  'invalid-syntax': 'The pattern is not a valid regular expression.',
  'nested-quantifier':
    'The pattern repeats a group that already repeats, which can freeze the grid.',
  'quantified-alternation':
    'The pattern repeats a group of alternatives, which can freeze the grid.',
  backreference: 'Backreferences are not supported in grid filters.',
  'too-many-quantifiers': 'The pattern has too many open-ended repeats.',
  'repeat-too-large': 'A repeat count in the pattern is too large.',
};

export function escapeRegexLiteral(text: string): string {
  return text.replace(/[\\^$.*+?()[\]{}|/-]/gu, '\\$&');
}

interface GroupFrame {
  hasQuantifier: boolean;
  hasAlternation: boolean;
}

/**
 * Static check for constructs that cause catastrophic backtracking.
 * Conservative: it can reject safe patterns, and it cannot prove that an accepted
 * pattern is fast, which is why execution also has a time budget.
 */
export function inspectRegexPattern(
  pattern: string,
  limits: GridRegexLimits = {},
): GridPatternRejection | undefined {
  const reject = (code: GridPatternRejectionCode): GridPatternRejection => ({
    code,
    message: messages[code],
  });
  if (pattern.length > (limits.maxLength ?? 200)) return reject('too-long');
  const maxRepeat = limits.maxRepeat ?? 100;
  const maxUnbounded = limits.maxUnboundedQuantifiers ?? 4;
  const nested = limits.rejectNestedQuantifiers !== false;
  const stack: GroupFrame[] = [];
  let unbounded = 0;
  let lastGroup: GroupFrame | undefined;
  let inClass = false;
  let i = 0;
  while (i < pattern.length) {
    const ch = pattern.charAt(i);
    if (ch === '\\') {
      const next = pattern.charAt(i + 1);
      if (
        !inClass &&
        (/[1-9]/u.test(next) || (next === 'k' && pattern.charAt(i + 2) === '<'))
      )
        return reject('backreference');
      i += 2;
      lastGroup = undefined;
      continue;
    }
    if (inClass) {
      if (ch === ']') inClass = false;
      i++;
      continue;
    }
    if (ch === '[') {
      inClass = true;
      lastGroup = undefined;
      i++;
      continue;
    }
    if (ch === '(') {
      stack.push({ hasQuantifier: false, hasAlternation: false });
      lastGroup = undefined;
      i++;
      if (pattern.charAt(i) === '?') i++;
      continue;
    }
    if (ch === ')') {
      lastGroup = stack.pop();
      const parent = stack[stack.length - 1];
      if (parent && lastGroup?.hasQuantifier) parent.hasQuantifier = true;
      i++;
      continue;
    }
    if (ch === '|') {
      const top = stack[stack.length - 1];
      if (top) top.hasAlternation = true;
      lastGroup = undefined;
      i++;
      continue;
    }
    let quantifier: 'open' | 'finite' | undefined;
    let width = 1;
    if (ch === '*' || ch === '+') quantifier = 'open';
    else if (ch === '?') quantifier = 'finite';
    else if (ch === '{') {
      const match = /^\{(\d+)(?:(,)(\d*))?\}/u.exec(pattern.slice(i));
      if (match) {
        width = match[0].length;
        const low = Number(match[1]);
        const high = match[2] ? (match[3] ? Number(match[3]) : Infinity) : low;
        if (high === Infinity) quantifier = 'open';
        else {
          if (Math.max(low, high) > maxRepeat)
            return reject('repeat-too-large');
          quantifier = high > 1 ? 'finite' : undefined;
        }
        if (low > maxRepeat) return reject('repeat-too-large');
      }
    }
    if (!quantifier) {
      lastGroup = undefined;
      i += width;
      continue;
    }
    if (quantifier === 'open') {
      if (++unbounded > maxUnbounded) return reject('too-many-quantifiers');
    }
    const top = stack[stack.length - 1];
    if (top) top.hasQuantifier = true;
    if (nested && lastGroup && (quantifier === 'open' || ch === '{')) {
      if (lastGroup.hasQuantifier) return reject('nested-quantifier');
      if (lastGroup.hasAlternation) return reject('quantified-alternation');
    }
    i += width;
    // a lazy or possessive suffix is not a new quantifier
    if (pattern.charAt(i) === '?') i++;
    lastGroup = undefined;
  }
  if (stack.length) return reject('invalid-syntax');
  return undefined;
}

export interface GridPatternFilter {
  readonly mode: GridPatternFilterMode;
  compile(input: string): GridPatternCompileResult;
  /** Filters in chunks, yielding between them and stopping at the time budget. */
  filter<TRow>(
    rows: readonly TRow[],
    getText: (row: TRow) => string,
    input: string,
    signal?: { readonly aborted: boolean },
  ): Promise<
    GridPatternFilterRun<TRow> & { readonly rejection?: GridPatternRejection }
  >;
}

export function createGridPatternFilter(
  options: GridPatternFilterOptions = {},
): GridPatternFilter {
  const mode = options.mode ?? 'contains';
  if (mode !== 'contains' && mode !== 'regex')
    throw new TypeError('mode must be "contains" or "regex"');
  const flags = options.caseInsensitive === false ? 'u' : 'iu';
  const now = options.now ?? (() => performance.now());
  const yieldToMain =
    options.yieldToMain ?? (() => new Promise<void>((r) => setTimeout(r, 0)));
  const chunk = Math.max(1, Math.floor(options.chunkSize ?? 500));
  const budget = options.regex?.timeBudgetMs ?? 50;

  const rejected = (
    rejection: GridPatternRejection,
  ): GridPatternCompileResult => {
    options.onFilterRejected?.(rejection);
    return { ok: false, ...rejection };
  };

  function compile(input: string): GridPatternCompileResult {
    if (input === '') return { ok: true, matches: () => true };
    if (mode === 'contains') {
      const needle =
        options.caseInsensitive === false ? input : input.toLowerCase();
      return {
        ok: true,
        matches: (text) =>
          (options.caseInsensitive === false
            ? text
            : text.toLowerCase()
          ).includes(needle),
      };
    }
    const problem = inspectRegexPattern(input, options.regex);
    if (problem) return rejected(problem);
    let re: RegExp;
    try {
      re = new RegExp(input, flags);
    } catch {
      return rejected({
        code: 'invalid-syntax',
        message: messages['invalid-syntax'],
      });
    }
    return { ok: true, matches: (text) => re.test(text) };
  }

  return {
    mode,
    compile,
    async filter(rows, getText, input, signal) {
      const compiled = compile(input);
      if (!compiled.ok)
        return {
          rows,
          complete: true,
          scanned: 0,
          rejection: { code: compiled.code, message: compiled.message },
        };
      const out: (typeof rows)[number][] = [];
      let start = now();
      for (let i = 0; i < rows.length; i++) {
        if (signal?.aborted)
          return {
            rows: out,
            complete: false,
            scanned: i,
            reason: 'aborted',
            message: 'Filtering was cancelled.',
          };
        const row = rows[i] as (typeof rows)[number];
        if (compiled.matches(getText(row))) out.push(row);
        if ((i + 1) % chunk === 0 && i + 1 < rows.length) {
          if (mode === 'regex' && now() - start > budget)
            return {
              rows: out,
              complete: false,
              scanned: i + 1,
              reason: 'time-budget',
              message: `Filtering stopped after ${i + 1} of ${rows.length} rows because it took longer than ${budget} ms. Use a simpler pattern.`,
            };
          await yieldToMain();
          start = now();
        }
      }
      return { rows: out, complete: true, scanned: rows.length };
    },
  };
}
