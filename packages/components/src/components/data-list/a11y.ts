/**
 * Pure accessibility helpers for WarDataList (area A08): roles, positional metadata, keyboard
 * navigation maths, type-ahead, announcement queue, keymap and a DOM self-check.
 */
import { toText } from './text.js';

export type WarDataListAriaRole = 'list' | 'listbox' | 'grid' | 'feed';

export function itemRoleFor(role: WarDataListAriaRole): string {
  switch (role) {
    case 'listbox':
      return 'option';
    case 'grid':
      return 'row';
    case 'feed':
      return 'article';
    default:
      return 'listitem';
  }
}

export function itemPosition(
  index: number,
  total: number | undefined,
  unknownTotal = false,
): { posinset: number; setsize: number } {
  return {
    posinset: index + 1,
    setsize: unknownTotal || total === undefined || total < 0 ? -1 : total,
  };
}

export type WarDataListNavKey =
  | 'ArrowUp'
  | 'ArrowDown'
  | 'ArrowLeft'
  | 'ArrowRight'
  | 'Home'
  | 'End'
  | 'PageUp'
  | 'PageDown';

export interface WarDataListNavOptions {
  count: number;
  orientation?: 'vertical' | 'horizontal';
  dir?: 'ltr' | 'rtl';
  wrap?: boolean;
  pageStep?: number;
}

/** Next focus index for a navigation key; returns the current index when nothing moves. */
export function navigate(
  current: number,
  key: string,
  options: WarDataListNavOptions,
): number {
  const { count } = options;
  if (count <= 0) return -1;
  const orientation = options.orientation ?? 'vertical';
  const rtl = options.dir === 'rtl';
  const prev =
    orientation === 'vertical' ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
  const next =
    orientation === 'vertical' ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
  const page = Math.max(1, options.pageStep ?? 10);
  const start = current < 0 ? 0 : current;
  const clamp = (value: number) => Math.min(count - 1, Math.max(0, value));
  const wrap = (value: number) =>
    options.wrap ? (value + count) % count : clamp(value);
  switch (key) {
    case prev:
      return current < 0 ? 0 : wrap(current - 1);
    case next:
      return current < 0 ? 0 : wrap(current + 1);
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    case 'PageUp':
      return clamp(start - page);
    case 'PageDown':
      return clamp(start + page);
    default:
      return current;
  }
}

/** Rows that fit the viewport, used when pageSize is 'viewport'. */
export function viewportPageStep(
  viewportHeight: number,
  itemHeight: number,
): number {
  return Math.max(1, Math.floor(viewportHeight / Math.max(1, itemHeight)) - 1);
}

export class WarDataListTypeAhead {
  private buffer = '';
  private last = 0;
  timeout: number;
  constructor(timeout = 700) {
    this.timeout = timeout;
  }
  push(char: string, now = Date.now()): string {
    if (now - this.last > this.timeout) this.buffer = '';
    this.last = now;
    this.buffer += char.toLocaleLowerCase();
    return this.buffer;
  }
  reset(): void {
    this.buffer = '';
  }
  /** Index of the next item whose text starts with the buffer, searching from `from` and wrapping. */
  match(
    texts: readonly string[],
    from: number,
    matcher?: (text: string, query: string) => boolean,
  ): number {
    const query = this.buffer;
    if (!query || !texts.length) return -1;
    const test =
      matcher ??
      ((text: string, q: string) => text.toLocaleLowerCase().startsWith(q));
    const repeated =
      query.length > 1 && [...query].every((c) => c === query[0]);
    const needle = repeated ? query[0]! : query;
    const begin = needle.length === 1 ? from + 1 : from;
    for (let step = 0; step < texts.length; step++) {
      const index = (begin + step + texts.length) % texts.length;
      if (test(texts[index]!, needle)) return index;
    }
    return -1;
  }
}

/** Where focus goes when the focused item disappears. */
export function focusFallbackIndex(
  previousKeys: readonly (string | number)[],
  removedKey: string | number,
  nextKeys: readonly (string | number)[],
  strategy: 'previous' | 'next' | 'first' | 'container',
): number {
  if (!nextKeys.length || strategy === 'container') return -1;
  if (strategy === 'first') return 0;
  const was = previousKeys.indexOf(removedKey);
  if (was < 0) return 0;
  const step = strategy === 'previous' ? -1 : 1;
  for (let i = was + step; i >= 0 && i < previousKeys.length; i += step) {
    const found = nextKeys.indexOf(previousKeys[i]!);
    if (found >= 0) return found;
  }
  const other = strategy === 'previous' ? 1 : -1;
  for (let i = was + other; i >= 0 && i < previousKeys.length; i += other) {
    const found = nextKeys.indexOf(previousKeys[i]!);
    if (found >= 0) return found;
  }
  return 0;
}

// ---------------------------------------------------------------- announcements

export interface WarDataListAnnouncement {
  message: string;
  politeness: 'polite' | 'assertive';
}

/** Debounces and de-duplicates messages; assertive messages replace the pending polite one. */
export class WarDataListAnnouncer {
  private pending?: WarDataListAnnouncement;
  private lastText = '';
  private lastAt = 0;
  debounce: number;
  disabled = false;
  constructor(debounce = 150) {
    this.debounce = debounce;
  }
  announce(
    message: string,
    politeness: 'polite' | 'assertive' = 'polite',
  ): void {
    if (this.disabled || !message) return;
    if (this.pending?.politeness === 'assertive' && politeness === 'polite')
      return;
    this.pending = { message, politeness };
  }
  /** Releases the pending message once the debounce window has passed. */
  flush(now = Date.now(), force = false): WarDataListAnnouncement | undefined {
    const pending = this.pending;
    if (!pending) return undefined;
    if (
      !force &&
      now - this.lastAt < this.debounce &&
      pending.politeness === 'polite'
    )
      return undefined;
    this.pending = undefined;
    // Repeating an identical message needs a changed text node, so alternate a zero-width suffix.
    const same = pending.message === this.lastText.replace(/​$/, '');
    const text =
      same && !this.lastText.endsWith('​')
        ? `${pending.message}​`
        : pending.message;
    this.lastText = text;
    this.lastAt = now;
    return { message: text, politeness: pending.politeness };
  }
}

// ---------------------------------------------------------------------- keymap

export interface WarDataListBinding {
  key: string;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
  meta: boolean;
}

export function parseBinding(text: string): WarDataListBinding {
  const parts = text.split('+').map((p) => p.trim());
  const key = parts[parts.length - 1]!;
  const mods = new Set(parts.slice(0, -1).map((m) => m.toLowerCase()));
  return {
    key: key.length === 1 ? key.toLowerCase() : key,
    ctrl: mods.has('ctrl') || mods.has('control'),
    alt: mods.has('alt') || mods.has('option'),
    shift: mods.has('shift'),
    meta: mods.has('meta') || mods.has('cmd') || mods.has('command'),
  };
}

export function matchesBinding(
  binding: WarDataListBinding,
  event: {
    key: string;
    ctrlKey: boolean;
    altKey: boolean;
    shiftKey: boolean;
    metaKey: boolean;
  },
): boolean {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  return (
    key === binding.key &&
    event.ctrlKey === binding.ctrl &&
    event.altKey === binding.alt &&
    event.shiftKey === binding.shift &&
    event.metaKey === binding.meta
  );
}

export function bindingId(binding: WarDataListBinding): string {
  return [
    binding.ctrl && 'Ctrl',
    binding.alt && 'Alt',
    binding.shift && 'Shift',
    binding.meta && 'Meta',
    binding.key,
  ]
    .filter(Boolean)
    .join('+');
}

/** Character-only bindings break WCAG 2.1.4 unless they can be turned off. */
export function isCharacterShortcut(binding: WarDataListBinding): boolean {
  return (
    binding.key.length === 1 && !binding.ctrl && !binding.alt && !binding.meta
  );
}

export function findConflicts(
  keymap: Record<string, string>,
): { binding: string; actions: string[] }[] {
  const seen = new Map<string, string[]>();
  for (const [action, text] of Object.entries(keymap)) {
    const id = bindingId(parseBinding(text));
    seen.set(id, [...(seen.get(id) ?? []), action]);
  }
  return [...seen.entries()]
    .filter(([, actions]) => actions.length > 1)
    .map(([binding, actions]) => ({ binding, actions }));
}

// ----------------------------------------------------------------- self-check

export interface WarDataListA11yIssue {
  rule: string;
  message: string;
  criterion: string;
  element?: string;
}

export interface WarDataListA11yReport {
  passed: boolean;
  issues: WarDataListA11yIssue[];
  checked: number;
}

/** Structural WCAG checks over rendered items; geometry checks only run when rects are non-empty. */
export function auditItems(
  items: readonly {
    role: string | null;
    name: string;
    tabindex: string | null;
    width: number;
    height: number;
    label: string;
  }[],
  options: { minTarget?: number; expectRole?: string } = {},
): WarDataListA11yReport {
  const issues: WarDataListA11yIssue[] = [];
  const minimum = options.minTarget ?? 24;
  const tabbable = items.filter((i) => i.tabindex === '0').length;
  items.forEach((item) => {
    if (!item.name.trim())
      issues.push({
        rule: 'name',
        message: 'Item has no accessible name',
        criterion: '4.1.2',
        element: item.label,
      });
    if (options.expectRole && item.role !== options.expectRole)
      issues.push({
        rule: 'role',
        message: `Expected role ${options.expectRole}, found ${toText(item.role)}`,
        criterion: '4.1.2',
        element: item.label,
      });
    if (
      item.width > 0 &&
      item.height > 0 &&
      (item.width < minimum || item.height < minimum)
    )
      issues.push({
        rule: 'target-size',
        message: `Target is smaller than ${minimum}px`,
        criterion: '2.5.8',
        element: item.label,
      });
  });
  if (items.length > 1 && tabbable === 0)
    issues.push({
      rule: 'focusable',
      message: 'No item is reachable with the keyboard',
      criterion: '2.1.1',
    });
  return { passed: issues.length === 0, issues, checked: items.length };
}
