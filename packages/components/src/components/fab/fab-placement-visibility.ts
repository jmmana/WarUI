import { MAX_RULE_LENGTH, MAX_RULES, MAX_PATH_LENGTH } from './fab-placement-rules.js';

/** Tracks scroll travel so small back-and-forth moves (jitter) never flip the direction. */
export interface ScrollTrack {
  last: number;
  travel: number;
}


/** Returns the settled direction once travel in one direction reaches `threshold` px. */
export function computeScrollStep(
  track: ScrollTrack,
  y: number,
  threshold: number,
): 'down' | 'up' | undefined {
  const delta = y - track.last;
  track.last = y;
  if (delta === 0) return undefined;
  if (Math.sign(delta) !== Math.sign(track.travel)) track.travel = 0;
  track.travel += delta;
  if (Math.abs(track.travel) < threshold) return undefined;
  const direction = track.travel > 0 ? 'down' : 'up';
  track.travel = 0;
  return direction;
}


/** Splits `show-in` into rules. Routes start with `/`, anything else is a section selector, `!` negates. */
export function parseShowIn(value: unknown): string[] {
  const items = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(/[\s,]+/)
      : [];
  return items
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter((item) => item !== '' && item.length <= MAX_RULE_LENGTH)
    .slice(0, MAX_RULES);
}


/**
 * Matches a path against a route pattern. `*` or `:name` match one segment, `**` any number.
 * Done by dynamic programming over segments, so hostile patterns cannot backtrack.
 */
export function isRouteMatch(pattern: string, path: string): boolean {
  if (pattern.length > MAX_RULE_LENGTH || path.length > MAX_PATH_LENGTH)
    return false;
  const split = (text: string) => text.split('/').filter(Boolean);
  const rule = split(pattern);
  const parts = split(path.split(/[?#]/)[0] ?? '');
  const memo = new Map<number, boolean>();
  const walk = (r: number, p: number): boolean => {
    const key = r * (parts.length + 1) + p;
    const known = memo.get(key);
    if (known !== undefined) return known;
    let isMatch: boolean;
    const token = rule[r];
    if (token === undefined) isMatch = p === parts.length;
    else if (token === '**')
      isMatch = walk(r + 1, p) || (p < parts.length && walk(r, p + 1));
    else if (p >= parts.length) isMatch = false;
    else if (token === '*' || token.startsWith(':') || token === parts[p])
      isMatch = walk(r + 1, p + 1);
    else isMatch = false;
    memo.set(key, isMatch);
    return isMatch;
  };
  return walk(0, 0);
}


export interface ShowInContext {
  path: string;
  /** Whether any element matching the selector is in the viewport. */
  section: (selector: string) => boolean;
}


/** Evaluates `show-in`: shown when no rule includes it or one does, and no `!` rule matches. */
export function isShownIn(
  rules: readonly string[],
  context: ShowInContext,
): boolean {
  const test = (rule: string) =>
    rule.startsWith('/')
      ? isRouteMatch(rule, context.path)
      : context.section(rule);
  const include = rules.filter((rule) => !rule.startsWith('!'));
  const exclude = rules
    .filter((rule) => rule.startsWith('!') && rule.length > 1)
    .map((rule) => rule.slice(1));
  if (exclude.some(test)) return false;
  return include.length === 0 || include.some(test);
}


/** `print-hidden`: `all` (default, print and embedded), `print` only, or `none`. */
export function parsePrintHidden(value: unknown): 'all' | 'print' | 'none' {
  if (typeof value !== 'string') return 'all';
  const text = value.trim().toLowerCase();
  if (text === 'false' || text === 'none') return 'none';
  return text === 'print' ? 'print' : 'all';
}


/** True inside an iframe; a cross-origin parent counts as embedded. */
export function isEmbedded(view: { self: unknown; top: unknown }): boolean {
  try {
    return view.self !== view.top;
  } catch {
    return true;
  }
}
