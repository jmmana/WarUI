/** Characters that must never reach a search input or a label: controls and invisibles. */
const UNSAFE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f​-‏‪-‮⁠-⁤⁦-⁩﻿]/g;

export const sanitizeSearch = (text: string): string =>
  text.normalize('NFC').replace(UNSAFE, '');

/** Bidi-isolates a label and strips embedding overrides that could spoof order. */
export const isolateLabel = (label: string): string =>
  `⁨${label.replace(/[‪-‮⁦-⁩]/g, '')}⁩`;

/** Only http, https, mailto, tel and relative URLs are allowed for icons and links. */
export function safeUrl(url: string): string | undefined {
  const trimmed = url.trim();
  if (/^(javascript|data|vbscript):/i.test(trimmed.replace(/[\u0000- ]/g, '')))
    return undefined;
  return /^(https?:|mailto:|tel:|\/|\.|#|[^:]*$)/i.test(trimmed)
    ? trimmed
    : undefined;
}

/** Values that appear twice, compared by their string form. */
export function duplicateValues(values: readonly unknown[]): unknown[] {
  const seen = new Set<string>();
  const dupes = new Set<unknown>();
  for (const v of values) {
    const key = typeof v === 'string' ? `s:${v}` : `${typeof v}:${String(v)}`;
    if (seen.has(key)) dupes.add(v);
    seen.add(key);
  }
  return [...dupes];
}

export interface SelectLimits {
  maxOptions: number;
  maxDepth: number;
  maxLabel: number;
}

/** Clamps a tree of options to size, depth and label limits. */
export function limitOptions<T extends { label: string; children?: T[] }>(
  options: readonly T[],
  limits: SelectLimits,
  depth = 0,
): T[] {
  if (depth >= limits.maxDepth) return [];
  return options.slice(0, limits.maxOptions).map((o) => ({
    ...o,
    label: o.label.slice(0, limits.maxLabel),
    ...(o.children
      ? { children: limitOptions(o.children, limits, depth + 1) }
      : {}),
  }));
}

/** What to do with an initial value that matches no option. */
export function initialValuePolicy<T>(
  value: T | null,
  known: readonly T[],
  policy: 'keep' | 'clear' | 'throw',
): T | null {
  if (value === null || known.includes(value)) return value;
  if (policy === 'throw')
    throw new RangeError(`Unknown value: ${String(value)}`);
  return policy === 'clear' ? null : value;
}

/** Runs an async load with a timeout and ignores results that arrive late. */
export function guardedLoad<T>(
  load: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
): { promise: Promise<T>; cancel: () => void } {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const promise = load(controller.signal).finally(() => clearTimeout(timer));
  return { promise, cancel: () => controller.abort() };
}

/** Renders a template function safely: errors fall back to plain text. */
export function safeTemplate<T>(
  render: (value: T) => string,
  fallback: (value: T) => string,
): (value: T) => string {
  return (value) => {
    try {
      return render(value);
    } catch {
      return fallback(value);
    }
  };
}

/** Plain-text copy of selected labels, with no markup. */
export const plainCopy = (labels: readonly string[]): string =>
  labels.map((l) => l.replace(/<[^>]*>/g, '')).join(', ');

/** Builds label nodes without HTML strings. */
export function labelNode(label: string): Text {
  return document.createTextNode(label);
}

export interface RestoredSelection<T> {
  value: T | null;
  stale: boolean;
}

/** Restores a saved value against lazily loaded options; stale values follow the policy. */
export function restoreSelection<T>(
  saved: T | null,
  loaded: readonly T[],
  policy: 'keep' | 'clear',
): RestoredSelection<T> {
  if (saved === null) return { value: null, stale: false };
  const found = loaded.includes(saved);
  return { value: found || policy === 'keep' ? saved : null, stale: !found };
}

/** Recent history with pinned items first and weighted by use count. */
export function rankRecent<T>(
  items: readonly { value: T; uses: number; pinned?: boolean }[],
  max: number,
): T[] {
  return [...items]
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.uses - a.uses)
    .slice(0, max)
    .map((i) => i.value);
}

/** Whether the code runs without a DOM, so restoration must wait. */
export const isServer = (): boolean => typeof document === 'undefined';
