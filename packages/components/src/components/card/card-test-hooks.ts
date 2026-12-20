import { safeMediaUrl } from './card-layout.js';
import { CardScheduler } from './card-scheduler.js';

/** The scheduler shared by every card of the page. */
export const cardScheduler = new CardScheduler();


// ---- deterministic ids (CARD-A11-F11) ----

let deterministicCounter = 0;


/** Next id of a deterministic card; `resetCardIds()` restarts the sequence. */
export function getNextDeterministicId(): string {
  return `war-card-t${++deterministicCounter}`;
}


/** Restarts the deterministic card id counter. */
export function applyCardIdsReset(): void {
  deterministicCounter = 0;
}


// ---- test helpers (CARD-A11-F06) ----

export const CARD_TEST_PARTS = [
  'toggle',
  'header',
  'body',
  'footer',
  'actions',
  'media',
  'fallback',
  'retry',
] as const;


export type CardTestPart = (typeof CARD_TEST_PARTS)[number];


/** Every element whose `data-testid` is `id`, in document order, including those in open shadow roots. */
export function getFindByTestId(root: ParentNode, id: string): HTMLElement[] {
  const found: HTMLElement[] = [];
  const visit = (scope: ParentNode): void => {
    for (const element of scope.querySelectorAll<HTMLElement>('*')) {
      if (element.getAttribute('data-testid') === id) found.push(element);
      if (element.shadowRoot) visit(element.shadowRoot);
    }
  };
  visit(root);
  return found;
}


// ---- lazy content (CARD-A11-F05) ----

const LAZY_SELECTOR = '[data-lazy-src],[data-lazy-srcset]';


/** Heavy light-DOM media that waits for `data-lazy-src` / `data-lazy-srcset` to be applied. */
export function getLazyTargets(host: Element): HTMLElement[] {
  return [...host.querySelectorAll<HTMLElement>(LAZY_SELECTOR)];
}


/** Applies (`true`) or removes (`false`) the deferred `src` and `srcset`; unsafe URLs are never applied. */
export function getSwapLazy(host: Element, realise: boolean): number {
  let touched = 0;
  for (const element of getLazyTargets(host)) {
    for (const [data, attr] of [
      ['lazySrc', 'src'],
      ['lazySrcset', 'srcset'],
    ] as const) {
      const value = element.dataset[data];
      if (value === undefined) continue;
      if (realise) {
        const safe =
          attr === 'src'
            ? safeMediaUrl(value)
            : value
                  .split(',')
                  .every((part) => safeMediaUrl(part.trim().split(/\s+/)[0]))
              ? value
              : undefined;
        if (safe === undefined) continue;
        element.setAttribute(attr, safe);
        element.removeAttribute('data-lazy-state');
        element.setAttribute('data-lazy-state', 'loading');
      } else {
        element.removeAttribute(attr);
        element.removeAttribute('data-lazy-state');
      }
      touched += 1;
    }
  }
  return touched;
}


// ---- metrics (CARD-A11-F09) ----

export interface CardMetrics {
  type: 'expand' | 'collapse';
  /** Time from the request to the finished render. */
  renderMs: number;
  /** Duration of the body animation (0 without one). */
  animationMs: number;
  /** Time spent waiting in the expand queue. */
  queuedMs: number;
  /** Request to end of work. */
  totalMs: number;
  /** Scroll height of the body in pixels (0 when it is not measured). */
  contentHeight: number;
  animated: boolean;
  reducedMotion: boolean;
}


export interface CardPerf {
  /** Template evaluations since the card was created. */
  renders: number;
  /** Update cycles (`update()` runs) since the card was created. */
  updates: number;
  /** Times a size or position was read from the layout. */
  layoutReads: number;
  /** Raw size notifications received. */
  resizeEvents: number;
  /** Size notifications that were acted on (the rest were coalesced or unchanged). */
  resizeHandled: number;
}


export interface CardResourceReport {
  timers: number;
  observers: number;
  listeners: number;
  scheduled: number;
  cached: number;
}
