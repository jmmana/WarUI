import { createManualClock, mulberry32 } from '../../base/reliability-kit.js';
import { type FeedTarget, type WarDividerFeedRow, type WarDividerFeedStats } from './reliability-part-1.js';


/** Keeps a container of dividers in step with a list of rows, touching only what changed. */
export class DividerFeed {
  private readonly elements = new Map<string, FeedTarget>();
  private readonly texts = new Map<string, string>();
  private queued: readonly WarDividerFeedRow[] | undefined;
  private halted = false;
  animate: boolean;
  private readonly tagName: string;
  readonly totals: WarDividerFeedStats = {
    created: 0,
    updated: 0,
    removed: 0,
    unchanged: 0,
  };

  constructor(
    private readonly container: HTMLElement,
    {
      animate = true,
      tag = 'war-divider',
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

  resume(): WarDividerFeedStats {
    this.halted = false;
    const rows = this.queued;
    this.queued = undefined;
    return rows
      ? this.update(rows)
      : { created: 0, updated: 0, removed: 0, unchanged: 0 };
  }

  update(rows: readonly WarDividerFeedRow[]): WarDividerFeedStats {
    const stats: WarDividerFeedStats = {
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
      let element = this.elements.get(row.id);
      let isChanged = false;
      if (!element) {
        element = this.createRow(row.id);
        stats.created += 1;
        isChanged = true;
      }
      if (this.syncRow(element, row)) isChanged = true;
      this.syncPlacement(element, previous);
      previous = element;
      if (isChanged && stats.created === 0) stats.updated += 1;
      else if (!isChanged) stats.unchanged += 1;
    }
    this.applyPruning(seen, stats);
    for (const key of Object.keys(stats) as (keyof WarDividerFeedStats)[])
      this.totals[key] += stats[key];
    return stats;
  }

  /** Creates and registers the element for a new row id. */
  private createRow(id: string): FeedTarget {
    const element = this.container.ownerDocument.createElement(
      this.tagName,
    ) as FeedTarget;
    this.elements.set(id, element);
    return element;
  }

  /** Copies the row onto its element; returns true when anything isChanged. */
  private syncRow(element: FeedTarget, row: WarDividerFeedRow): boolean {
    let isChanged = false;
    if (element.label !== row.label) {
      element.label = row.label;
      isChanged = true;
    }
    if (row.tone !== undefined && element.tone !== row.tone) {
      element.tone = row.tone;
      isChanged = true;
    }
    if (element.animateUpdates !== this.animate)
      element.animateUpdates = this.animate;
    const text = row.content ?? '';
    if (this.texts.get(row.id) !== text) {
      element.textContent = text;
      this.texts.set(row.id, text);
      isChanged = true;
    }
    return isChanged;
  }

  /** Puts the element right after `previous` (or first) in the container. */
  private syncPlacement(element: FeedTarget, previous: Element | null): void {
    const expected: Element | null = previous
      ? previous.nextElementSibling
      : this.container.firstElementChild;
    if (element.parentElement !== this.container || expected !== element) {
      this.container.insertBefore(element, expected);
    }
  }

  /** Removes the elements whose rows are no longer present. */
  private applyPruning(seen: Set<string>, stats: WarDividerFeedStats): void {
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

export interface WarDividerClock {
  now(): number;
  setTimeout(callback: () => void, delay?: number): number;
  clearTimeout(handle: number | undefined): void;
}


export const systemClock: WarDividerClock = {
  now: () => globalThis.performance?.now() ?? Date.now(),
  setTimeout: (callback, delay) => globalThis.setTimeout(callback, delay),
  clearTimeout: (handle) => globalThis.clearTimeout(handle),
};


export interface WarDividerFakeClock extends WarDividerClock {
  tick(ms: number): void;
  pending(): number;
}


/** A clock that only moves when told to, for repeatable tests of delays. */
export function createFakeClock(start = 0): WarDividerFakeClock {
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

export interface WarDividerReferenceState {
  id: string;
  description: string;
  props: Readonly<Record<string, string | boolean | number>>;
}


/** States for screenshot and accessibility checks. */
export const dividerReferenceStates: readonly WarDividerReferenceState[] =
  Object.freeze<WarDividerReferenceState[]>([
    {
      id: 'default',
      description: 'Default line with a label',
      props: { label: 'Section' },
    },
    {
      id: 'vertical',
      description: 'Vertical orientation',
      props: { label: 'Vertical', orientation: 'vertical' },
    },
    {
      id: 'collapsible',
      description: 'Collapsible label',
      props: { label: 'Collapsible', collapsible: true },
    },
    {
      id: 'loading',
      description: 'Loading skeleton',
      props: { label: 'Loading', loading: true },
    },
    {
      id: 'invalid',
      description: 'Invalid data state',
      props: { label: 'Invalid', invalid: true },
    },
    {
      id: 'tone-danger',
      description: 'Danger tone',
      props: { label: 'Danger', tone: 'danger' },
    },
    {
      id: 'compact',
      description: 'Compact density',
      props: { label: 'Compact', density: 'compact' },
    },
    {
      id: 'long-label',
      description: 'Very long label',
      props: {
        label:
          'A very long label that has to wrap or shorten on narrow containers',
      },
    },
  ]);


/** Small deterministic generator, so a failing seed replays the same sequence. */
export function seededRandom(seed: number): () => number {
  return mulberry32(seed, true);
}
