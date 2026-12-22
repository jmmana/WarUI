import { createManualClock, mulberry32 } from '../../base/reliability-kit.js';
import { type FeedTarget, type WarCollapseFeedRow, type WarCollapseFeedStats } from './reliability-part-1.js';


/** Keeps a container of collapses in step with a list of rows, touching only what changed. */
export class CollapseFeed {
  private readonly elements = new Map<string, FeedTarget>();
  private readonly texts = new Map<string, string>();
  private queued: readonly WarCollapseFeedRow[] | undefined;
  private halted = false;
  animate: boolean;
  private readonly tagName: string;
  readonly totals: WarCollapseFeedStats = {
    created: 0,
    updated: 0,
    removed: 0,
    unchanged: 0,
  };

  constructor(
    private readonly container: HTMLElement,
    {
      animate = true,
      tag = 'war-collapse',
    }: { animate?: boolean; tag?: string } = {},
  ) {
    this.animate = animate;
    this.tagName = tag;
  }

  get paused(): boolean {
    return this.halted;
  }

  /** Stop applying changes. The latest rows are kept and applied on resume. */
  pause(): void {
    this.halted = true;
  }

  resume(): WarCollapseFeedStats {
    this.halted = false;
    const rows = this.queued;
    this.queued = undefined;
    return rows
      ? this.update(rows)
      : { created: 0, updated: 0, removed: 0, unchanged: 0 };
  }

  update(rows: readonly WarCollapseFeedRow[]): WarCollapseFeedStats {
    const stats: WarCollapseFeedStats = {
      created: 0,
      updated: 0,
      removed: 0,
      unchanged: 0,
    };
    if (this.halted) {
      this.queued = rows;
      return stats;
    }
    const seen = new Set<string>();
    let previous: Element | null = null;
    for (const row of rows) {
      if (!row || typeof row.id !== 'string' || seen.has(row.id)) continue;
      seen.add(row.id);
      previous = this.syncRow(row, previous, stats);
    }
    this.syncRemoved(seen, stats);
    for (const key of Object.keys(stats) as (keyof WarCollapseFeedStats)[])
      this.totals[key] += stats[key];
    return stats;
  }

  /** Creates or updates the element of one row and puts it in order; returns it. */
  private syncRow(row: WarCollapseFeedRow, previous: Element | null, stats: WarCollapseFeedStats): Element {
      let element = this.elements.get(row.id);
      let changed = false;
      if (!element) {
        element = this.container.ownerDocument.createElement(
          this.tagName,
        ) as FeedTarget;
        this.elements.set(row.id, element);
        stats.created += 1;
        changed = true;
      }
      if (element.label !== row.label) {
        element.label = row.label;
        changed = true;
      }
      if (row.open !== undefined && element.open !== row.open) {
        element.open = row.open;
        changed = true;
      }
      const wanted = this.animate ? 'height' : 'none';
      if (element.animation !== wanted) element.animation = wanted;
      const text = row.content ?? '';
      if (this.texts.get(row.id) !== text) {
        element.textContent = text;
        this.texts.set(row.id, text);
        changed = true;
      }
      const expected: Element | null = previous
        ? previous.nextElementSibling
        : this.container.firstElementChild;
      if (element.parentElement !== this.container || expected !== element) {
        this.container.insertBefore(element, expected);
      }
    if (changed && stats.created === 0) stats.updated += 1;
    else if (!changed) stats.unchanged += 1;
    return element;
  }

  /** Removes the elements of rows that are no longer listed. */
  private syncRemoved(seen: Set<string>, stats: WarCollapseFeedStats): void {
    for (const [id, element] of this.elements) {
      if (seen.has(id)) continue;
      element.remove();
      this.elements.delete(id);
      this.texts.delete(id);
      stats.removed += 1;
    }
  }

  destroy(): void {
    for (const element of this.elements.values()) element.remove();
    this.elements.clear();
    this.texts.clear();
    this.queued = undefined;
  }
}


// ------------------------------------------------------------ shared observers

// -------------------------------------------------------------- lazy features

// ------------------------------------------------------------ data state

// ---------------------------------------------------------------- fake time

export interface WarCollapseClock {
  now(): number;
  setTimeout(callback: () => void, delay?: number): number;
  clearTimeout(handle: number | undefined): void;
}


export const systemClock: WarCollapseClock = {
  now: () => Date.now(),
  setTimeout: (callback, delay) => globalThis.setTimeout(callback, delay),
  clearTimeout: (handle) => globalThis.clearTimeout(handle),
};


export interface WarCollapseFakeClock extends WarCollapseClock {
  tick(ms: number): void;
  pending(): number;
}


/** A clock that only moves when told to, for repeatable tests of delays. */
export function createFakeClock(start = 0): WarCollapseFakeClock {
  const clock = createManualClock(start);
  return {
    now: clock.now,
    setTimeout: clock.setTimeout,
    clearTimeout: clock.clearTimeout,
    tick: clock.tick,
    pending: () => clock.pending,
  };
}


// ----------------------------------------------------- reference states, seeds

export interface WarCollapseReferenceState {
  id: string;
  description: string;
  props: Readonly<Record<string, string | boolean | number>>;
}


/** States for screenshot and accessibility checks. */
export const collapseReferenceStates: readonly WarCollapseReferenceState[] =
  /* @__PURE__ */ Object.freeze<WarCollapseReferenceState[]>([
    {
      id: 'closed',
      description: 'Closed, default',
      props: { label: 'Closed' },
    },
    { id: 'open', description: 'Open', props: { label: 'Open', open: true } },
    {
      id: 'disabled',
      description: 'Disabled with a reason',
      props: {
        label: 'Disabled',
        disabled: true,
        'disabled-reason': 'Not available',
      },
    },
    {
      id: 'loading',
      description: 'Open and loading',
      props: { label: 'Loading', open: true, loading: true },
    },
    {
      id: 'invalid',
      description: 'Open with invalid values',
      props: { label: 'Invalid', open: true, invalid: true },
    },
    {
      id: 'tone-danger',
      description: 'Danger tone',
      props: { label: 'Danger', tone: 'danger', open: true },
    },
    {
      id: 'compact',
      description: 'Compact density',
      props: { label: 'Compact', density: 'compact', open: true },
    },
    {
      id: 'long-label',
      description: 'Very long label',
      props: {
        label:
          'A very long label that has to wrap or shorten on narrow containers',
        open: true,
      },
    },
  ]);


/** Small deterministic generator, so a failing seed replays the same sequence. */
export function seededRandom(seed: number): () => number {
  return mulberry32(seed, true);
}
