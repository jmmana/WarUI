import { WAR_SIZES, clamp, enumOr, type WarSize } from '../../base/variants.js';

export const POSITIONS = [
  'bottom-end',
  'bottom-start',
  'top-end',
  'top-start',
  'bottom',
  'top',
  'start',
  'end',
] as const;
export const MODES = ['fixed', 'inline'] as const;
export const ICONS = ['arrow', 'chevron', 'none'] as const;
export const MILESTONES = [25, 50, 75, 100] as const;
const AVOID_GAP_PX = 8;

export type WarBackToTopPosition = (typeof POSITIONS)[number];
export type WarBackToTopMode = (typeof MODES)[number];
export type WarBackToTopIcon = (typeof ICONS)[number];

/** One responsive rule. Every matching rule applies in order; later rules win. */
export interface WarBackToTopResponsiveRule {
  /** Applies from this viewport width in CSS pixels. */
  minWidth?: number;
  /** Applies up to this viewport width in CSS pixels. */
  maxWidth?: number;
  size?: WarSize;
  position?: WarBackToTopPosition;
  /** Hides the button (reason `responsive`). */
  hidden?: boolean;
}

export interface ResolvedResponsive {
  size?: WarSize;
  position?: WarBackToTopPosition;
  hidden: boolean;
}

/** Reads rules from an array or a JSON string; anything unusable is dropped. */
export function parseRules(value: unknown): WarBackToTopResponsiveRule[] {
  let data = value;
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data) as unknown;
    } catch {
      return [];
    }
  }
  if (!Array.isArray(data)) return [];
  const rules: WarBackToTopResponsiveRule[] = [];
  for (const entry of data as unknown[]) {
    if (!entry || typeof entry !== 'object') continue;
    const raw = entry as Record<string, unknown>;
    const rule: WarBackToTopResponsiveRule = {};
    if (typeof raw.minWidth === 'number' && Number.isFinite(raw.minWidth))
      rule.minWidth = raw.minWidth;
    if (typeof raw.maxWidth === 'number' && Number.isFinite(raw.maxWidth))
      rule.maxWidth = raw.maxWidth;
    const size = enumOr(raw.size, WAR_SIZES, undefined);
    if (size) rule.size = size;
    const position = enumOr(raw.position, POSITIONS, undefined);
    if (position) rule.position = position;
    if (typeof raw.hidden === 'boolean') rule.hidden = raw.hidden;
    rules.push(rule);
  }
  return rules;
}

export function resolveResponsive(
  rules: readonly WarBackToTopResponsiveRule[],
  width: number,
): ResolvedResponsive {
  const result: ResolvedResponsive = { hidden: false };
  for (const rule of rules) {
    if (rule.minWidth !== undefined && width < rule.minWidth) continue;
    if (rule.maxWidth !== undefined && width > rule.maxWidth) continue;
    if (rule.size) result.size = rule.size;
    if (rule.position) result.position = rule.position;
    if (rule.hidden !== undefined) result.hidden = rule.hidden;
  }
  return result;
}

/** Scroll progress from 0 to 1; a page that does not scroll reports 0. */
export function progressRatio(top: number, range: number): number {
  if (!(range > 0)) return 0;
  return Math.round(clamp(top / range, 0, 1, 0) * 1000) / 1000;
}

/** The highest milestone reached, or 0 below the first. */
export function milestoneFor(percent: number): number {
  let reached = 0;
  for (const mark of MILESTONES) if (percent >= mark) reached = mark;
  return reached;
}

export interface Box {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

/**
 * Distance in pixels the button must move away from its edge to clear the given
 * elements. Only elements that overlap the button's column and sit on its side of
 * the viewport count; `edge` is `bottom` or `top`.
 */
export function avoidShift(
  edge: 'top' | 'bottom',
  button: Box,
  others: readonly Box[],
  viewportHeight: number,
): number {
  let shift = 0;
  for (const box of others) {
    if (box.right <= button.left || box.left >= button.right) continue;
    if (box.bottom <= box.top) continue;
    if (edge === 'bottom') {
      if (box.bottom <= viewportHeight / 2 || box.top >= viewportHeight)
        continue;
      shift = Math.max(shift, viewportHeight - box.top + AVOID_GAP_PX);
    } else {
      if (box.top >= viewportHeight / 2 || box.bottom <= 0) continue;
      shift = Math.max(shift, box.bottom + AVOID_GAP_PX);
    }
  }
  return Math.max(0, Math.round(shift));
}

/** Watches the elements matched by a selector and reports when they move, resize or appear. */
export class AvoidWatcher {
  private resize: ResizeObserver | undefined;
  private mutation: MutationObserver | undefined;
  private watched = new Set<Element>();
  private selector = '';

  constructor(private readonly onChange: () => void) {}

  elements(doc: Document, selector: string): Element[] {
    if (!selector.trim()) return [];
    try {
      return [...doc.querySelectorAll(selector)];
    } catch {
      return [];
    }
  }

  /** Starts, retargets or (with an empty selector) stops watching. */
  watch(doc: Document, selector: string, exclude: Element): void {
    const text = selector.trim();
    if (text !== this.selector) this.stop();
    this.selector = text;
    if (!text) return;
    const view = doc.defaultView;
    if (!this.mutation && view?.MutationObserver) {
      this.mutation = new view.MutationObserver(() => {
        this.sync(doc, exclude);
        this.onChange();
      });
      this.mutation.observe(doc.body ?? doc.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['style', 'class', 'hidden'],
      });
    }
    this.sync(doc, exclude);
  }

  private sync(doc: Document, exclude: Element): void {
    if (typeof ResizeObserver !== 'function') return;
    this.resize ??= new ResizeObserver(() => this.onChange());
    const next = new Set(
      this.elements(doc, this.selector).filter(
        (el) => el !== exclude && !exclude.contains(el),
      ),
    );
    for (const el of this.watched) if (!next.has(el)) this.resize.unobserve(el);
    for (const el of next) if (!this.watched.has(el)) this.resize.observe(el);
    this.watched = next;
  }

  stop(): void {
    this.mutation?.disconnect();
    this.resize?.disconnect();
    this.mutation = undefined;
    this.resize = undefined;
    this.watched = new Set();
  }
}
