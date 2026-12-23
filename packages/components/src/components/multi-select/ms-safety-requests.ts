import { multiSelectSanitizeText, type MultiSelectDataWarning } from './ms-safety-sanitize.js';

/** Cuts text to max characters; reports whether it was cut. */
export function multiSelectClamp(
  text: string,
  max: number,
): { text: string; cut: boolean } {
  if (max <= 0 || text.length <= max) return { text, cut: false };
  return { text: text.slice(0, max), cut: true };
}

/** Ignores a repeat of the same action key inside windowMs, so a double fire counts once. */
export class MultiSelectDedupe {
  private lastKey = '';
  private lastAt = Number.NEGATIVE_INFINITY;
  constructor(
    public windowMs = 50,
    private readonly now: () => number = () => Date.now(),
  ) {}
  accept(key: string): boolean {
    const t = this.now();
    if (key === this.lastKey && t - this.lastAt < this.windowMs) return false;
    this.lastKey = key;
    this.lastAt = t;
    return true;
  }
}

/** Rejects when the promise does not settle within ms. */
export function multiSelectWithTimeout<T>(
  p: Promise<T>,
  ms: number,
): Promise<T> {
  if (ms <= 0) return p;
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e: unknown) => {
        clearTimeout(t);
        reject(e instanceof Error ? e : new Error(String(e)));
      },
    );
  });
}

/** Accepts only arrays, or { data: [] }; items failing the check are dropped with a warning. */
export function multiSelectValidateResponse(
  response: unknown,
  isItem: (item: unknown) => boolean = (i) => i !== null && i !== undefined,
): { items: unknown[]; warnings: MultiSelectDataWarning[] } {
  const warnings: MultiSelectDataWarning[] = [];
  const raw = Array.isArray(response)
    ? response
    : response &&
        typeof response === 'object' &&
        Array.isArray((response as { data?: unknown }).data)
      ? (response as { data: unknown[] }).data
      : undefined;
  if (!raw) {
    warnings.push({
      code: 'RESPONSE_SHAPE',
      message: 'response is not an array',
    });
    return { items: [], warnings };
  }
  const items: unknown[] = [];
  raw.forEach((it, index) => {
    if (isItem(it)) items.push(it);
    else
      warnings.push({
        code: 'RESPONSE_ITEM',
        message: 'invalid item dropped',
        index,
      });
  });
  return { items, warnings };
}

/** Splits pasted text into clean tokens, stripping markup and capping the count. */
export function multiSelectParsePaste(
  text: string,
  delimiters: string,
  maxTokens: number,
): { tokens: string[]; truncated: boolean } {
  const plain = text.replace(/<[^>]*>/g, ' ');
  const escaped = delimiters.replace(/[\\\]^-]/g, '\\$&');
  const split = new RegExp(`[${escaped || ',;\\n'}\\n]+`);
  const all = plain
    .split(split)
    .map(multiSelectSanitizeText)
    .filter((t) => t !== '');
  const unique = [...new Set(all)];
  return maxTokens > 0 && unique.length > maxTokens
    ? { tokens: unique.slice(0, maxTokens), truncated: true }
    : { tokens: unique, truncated: false };
}

/** Runs a developer callback; a throw becomes a report and the fallback value. */
export function multiSelectSafeCall<A extends unknown[], R>(
  name: string,
  fn: ((...args: A) => R) | undefined,
  fallback: R,
  report: (name: string, error: unknown) => void,
  ...args: A
): R {
  if (!fn) return fallback;
  try {
    return fn(...args);
  } catch (error) {
    report(name, error);
    return fallback;
  }
}
