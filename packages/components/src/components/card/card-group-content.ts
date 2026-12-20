import { cssLength } from './card-layout.js';

/** Selection modes of a card group. */
export const SELECTION_MODES = ['none', 'single', 'multiple'] as const;

export const ORIENTATIONS = ['both', 'horizontal', 'vertical'] as const;

export const FILTER_MODES = ['hide', 'dim'] as const;

export const STAGGER_MODES = ['none', 'enter', 'exit', 'both'] as const;


/** Largest delay of the last card of a staggered sequence, so cards stay interactive quickly. */
export const MAX_STAGGER_SPAN = 400;


const GAPS: Readonly<Record<string, string>> = {
  none: '0',
  xs: 'var(--war-space-xs)',
  sm: 'var(--war-space-sm)',
  md: 'var(--war-space-md)',
  lg: 'var(--war-space-lg)',
  xl: 'var(--war-space-xl)',
};


/** CSS value of a `gap` token (`none` to `xl`) or length; anything else falls back to `md`. */
export function getGapOf(value: unknown): string {
  const text = typeof value === 'string' ? value.trim() : '';
  return GAPS[text] ?? cssLength(value) ?? GAPS['md']!;
}


/** Unique ids of a space or comma separated list. */
export function getSplitIds(value: unknown): string[] {
  if (typeof value !== 'string') return [];
  return [...new Set(value.split(/[\s,]+/).filter(Boolean))];
}


/** Minimal shape of the card members the group reads and writes. */
export interface GroupCard extends HTMLElement {
  heading: string;
  subtitle: string;
  meta: string;
  body: string;
  footer: string;
  label: string;
  expanded: boolean;
  collapsible: boolean;
  controlled: boolean;
  selected: boolean;
  selectable: boolean;
  disabled: boolean;
  visible: boolean;
  name: string;
  rovingTabindex: boolean;
  orientation: string;
  updateComplete?: Promise<unknown>;
}


/** Checks whether card. */
export function isCard(node: unknown): node is GroupCard {
  return node instanceof HTMLElement && node.localName === 'war-card';
}


// Content binding

const CONTENT_KEYS = [
  'heading',
  'subtitle',
  'meta',
  'body',
  'footer',
  'label',
  'icon',
  'avatar',
  'mediaSrc',
  'mediaAlt',
] as const;


/** Sets the known content properties whose value changed; returns their names. Unknown keys are ignored. */
export function applyContent(
  target: Record<string, unknown>,
  data: Readonly<Record<string, unknown>>,
): string[] {
  const changed: string[] = [];
  for (const key of CONTENT_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(data, key)) continue;
    const raw = data[key];
    if (raw !== undefined && typeof raw !== 'string' && typeof raw !== 'number')
      continue;
    const next = raw === undefined ? '' : String(raw);
    if (target[key] === next) continue;
    target[key] = next;
    changed.push(key);
  }
  return changed;
}


/** Text announced when a live card changes: subtitle and body, or the heading. */
export function getContentSummary(card: {
  heading: string;
  subtitle: string;
  body: string;
}): string {
  const text = [card.subtitle, card.body].filter(Boolean).join('. ');
  return text || card.heading;
}


// Filtering

const TEXT_KEYS = ['heading', 'subtitle', 'meta', 'body', 'footer'] as const;


/** Lower-cased searchable text of a card: its text properties and light DOM text. */
export function getCardText(card: HTMLElement): string {
  const record = card as unknown as Record<string, unknown>;
  const parts = TEXT_KEYS.map((key) => record[key]).filter(
    (value): value is string => typeof value === 'string' && value !== '',
  );
  parts.push(card.textContent ?? '');
  return parts.join(' ').toLowerCase();
}


function getKebab(text: string): string {
  return text.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}


/** Value of a sortable or filterable field: a text property, `text`, or a `data-*` attribute. */
export function getFieldOf(card: HTMLElement, key: string): string {
  if (key === 'text') return getCardText(card);
  if ((TEXT_KEYS as readonly string[]).includes(key)) {
    const value = (card as unknown as Record<string, unknown>)[key];
    return typeof value === 'string' ? value : '';
  }
  return (
    card.getAttribute(`data-${key}`) ??
    card.getAttribute(`data-${getKebab(key)}`) ??
    ''
  );
}


/**
 * Filter expression: words that must all appear in the card text, and
 * `key:value` terms (several values separated by commas) matched against a
 * field. No code is evaluated.
 */
export function getMatchesFilter(card: HTMLElement, expression: string): boolean {
  const terms = expression.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const text = getCardText(card);
  return terms.every((term) => {
    const split = /^([\w-]+)[:=](.+)$/.exec(term);
    if (!split) return text.includes(term);
    const field = getFieldOf(card, split[1] ?? '').toLowerCase();
    return (split[2] ?? '').split(',').some((value) => value === field);
  });
}


// Sorting

const collator =
  typeof Intl !== 'undefined'
    ? new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })
    : undefined;


/** Compares two field values: numerically when both are numbers, otherwise as natural text. */
export function getCompareValues(a: string, b: string): number {
  const x = a.trim() === '' ? NaN : Number(a);
  const y = b.trim() === '' ? NaN : Number(b);
  if (Number.isFinite(x) && Number.isFinite(y)) return x - y;
  return collator ? collator.compare(a, b) : a < b ? -1 : a > b ? 1 : 0;
}


/** Stable sort of `cards`; cards with an empty value always go last. */
export function getSortCards<T extends HTMLElement>(
  cards: readonly T[],
  by: string | ((a: T, b: T) => number),
  direction: 'asc' | 'desc',
): T[] {
  const sign = direction === 'desc' ? -1 : 1;
  const compare =
    typeof by === 'function'
      ? (a: T, b: T): number => {
          try {
            const result = Number(by(a, b));
            return Number.isFinite(result) ? sign * result : 0;
          } catch {
            return 0;
          }
        }
      : (a: T, b: T): number => {
          const x = getFieldOf(a, by);
          const y = getFieldOf(b, by);
          if (x === '' || y === '') return x === y ? 0 : x === '' ? 1 : -1;
          return sign * getCompareValues(x, y);
        };
  return [...cards].sort(compare);
}


/** Moves `node` before `ref` without losing focus where the platform allows it. */
export function getPlaceBefore(parent: Node, node: Node, ref: Node | null): void {
  const mover = parent as Node & {
    moveBefore?: (node: Node, ref: Node | null) => void;
  };
  if (typeof mover.moveBefore === 'function') {
    try {
      mover.moveBefore(node, ref);
      return;
    } catch {
      // Fall back to a plain move below.
    }
  }
  parent.insertBefore(node, ref);
}


/** Reorders `cards` (children of one parent) into `target` order, touching only what is needed. */
export function getReorder(
  cards: readonly HTMLElement[],
  target: readonly HTMLElement[],
): void {
  const first = cards[0];
  const parent = first?.parentNode;
  if (!first || !parent) return;
  const rest = new Set(target);
  const next = (node: Element): Element | null => {
    let sibling = node.nextElementSibling;
    while (sibling && !rest.has(sibling as HTMLElement))
      sibling = sibling.nextElementSibling;
    return sibling;
  };
  let cursor: Element | null = first;
  for (const card of target) {
    rest.delete(card);
    if (card === cursor) cursor = cursor ? next(cursor) : null;
    else getPlaceBefore(parent, card, cursor);
  }
}
