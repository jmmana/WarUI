/** Pure helpers behind the range picker's pane, scroll, snapping, paste and audit features. */

export type SnapBehavior = 'nearest' | 'floor' | 'reject';

/** Snaps a typed segment value to a step; `reject` returns undefined when it is off-step. */
export function snapToStep(
  value: number,
  step: number,
  behavior: SnapBehavior,
  max = 59,
): number | undefined {
  if (step <= 1 || value % step === 0) return value;
  if (behavior === 'reject') return undefined;
  const floor = Math.floor(value / step) * step;
  if (behavior === 'floor') return floor;
  const up = floor + step;
  const pick = value - floor < up - value ? floor : up;
  return pick > max ? floor : pick;
}

/** Spreads a pasted fragment over consecutive segment kinds starting at the focused one. */
export function distributeFragment(
  fragment: string,
  order: readonly ('year' | 'month' | 'day')[],
  from: number,
): Partial<Record<'year' | 'month' | 'day', number>> {
  const parts = fragment
    .trim()
    .split(/[^\d]+/)
    .filter(Boolean);
  const out: Partial<Record<'year' | 'month' | 'day', number>> = {};
  const iso = /^\d{4}-\d{1,2}-\d{1,2}$/.test(fragment.trim());
  if (iso) {
    const [y, m, d] = parts.map(Number);
    return { year: y, month: m, day: d };
  }
  let slot = from;
  for (const part of parts) {
    const kind = order[slot];
    if (!kind) break;
    if (part.length === 4 && kind !== 'year') {
      const at = order.indexOf('year');
      if (at >= 0) {
        out.year = Number(part);
        slot = at + 1;
        continue;
      }
    }
    out[kind] = Number(part);
    slot++;
  }
  return out;
}

export interface PaneMonths {
  left: number;
  right: number;
}

/** Keeps the left pane from passing the right one (month indexes), unless overlap is allowed. */
export function clampPanes(
  panes: PaneMonths,
  moved: 'left' | 'right',
  allowOverlap: boolean,
): PaneMonths {
  if (allowOverlap) return panes;
  if (moved === 'left' && panes.left >= panes.right)
    return { left: panes.left, right: panes.left + 1 };
  if (moved === 'right' && panes.right <= panes.left)
    return { left: panes.right - 1, right: panes.right };
  return panes;
}

/** After a start is picked in the right pane, `start-to-first-pane` moves that month left. */
export function shiftPanesOnSelect(
  panes: PaneMonths,
  clickedPane: 'left' | 'right',
  mode: 'none' | 'start-to-first-pane',
): PaneMonths {
  if (mode === 'none' || clickedPane === 'left') return panes;
  return { left: panes.right, right: panes.right + 1 };
}

/** Months to render in a virtual list: the visible ones plus the overscan on each side. */
export function virtualWindow(
  firstVisible: number,
  visibleCount: number,
  overscan: number,
  total: number,
): { start: number; end: number; count: number } {
  const start = Math.max(0, firstVisible - overscan);
  const end = Math.min(total, firstVisible + visibleCount + overscan);
  return { start, end, count: end - start };
}

/** Index of the first month whose bottom edge is below the viewport top (heights per month). */
export function topMonthAt(
  scrollTop: number,
  heights: readonly number[],
): number {
  let acc = 0;
  for (let i = 0; i < heights.length; i++) {
    acc += heights[i]!;
    if (acc > scrollTop) return i;
  }
  return Math.max(0, heights.length - 1);
}

/** Scroll offset that aligns a month header with the top of the scroll area. */
export function offsetOfMonth(
  index: number,
  heights: readonly number[],
): number {
  return heights.slice(0, index).reduce((a, b) => a + b, 0);
}

/** Calendar grid computed in UTC so DST and the host zone never duplicate or drop a day. */
export function monthGrid(
  year: number,
  month: number,
  weekStart = 0,
): string[] {
  const first = Date.UTC(year, month - 1, 1);
  const lead = (new Date(first).getUTCDay() - weekStart + 7) % 7;
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = Math.ceil((lead + days) / 7) * 7;
  return Array.from({ length: cells }, (_, i) =>
    new Date(first + (i - lead) * 86_400_000).toISOString().slice(0, 10),
  );
}

/** Long-press detector: reports `fire` after `ms` unless cancelled or moved. */
export function createLongPress(
  fire: () => void,
  ms = 500,
  schedule: (cb: () => void, ms: number) => unknown = setTimeout,
  cancelTimer: (id: unknown) => void = (id) =>
    clearTimeout(id as ReturnType<typeof setTimeout>),
): { start(): void; cancel(): void } {
  let id: unknown;
  return {
    start() {
      this.cancel();
      id = schedule(() => {
        id = undefined;
        fire();
      }, ms);
    },
    cancel() {
      if (id !== undefined) cancelTimer(id);
      id = undefined;
    },
  };
}

/** Inclusive end date to the exclusive end used by booking systems, and back. */
export function toExclusiveEnd(end: string): string {
  return new Date(Date.parse(`${end}T00:00Z`) + 86_400_000)
    .toISOString()
    .slice(0, 10);
}
export function fromExclusiveEnd(end: string): string {
  return new Date(Date.parse(`${end}T00:00Z`) - 86_400_000)
    .toISOString()
    .slice(0, 10);
}

/** Stamps events with a monotonic sequence number and a timestamp. */
export function createEventStamper(
  now: () => number = Date.now,
): <T extends object>(
  detail: T,
) => T & { sequence: number; timestamp: number } {
  let sequence = 0;
  return (detail) => ({ ...detail, sequence: ++sequence, timestamp: now() });
}

/** Names of the events and their detail keys the picker promises not to change. */
export const eventStabilityManifest: Readonly<
  Record<string, { since: string; detail: readonly string[] }>
> = {
  'range-change': { since: '0.1', detail: ['start', 'end'] },
  'before-navigate': { since: '0.2', detail: ['from', 'to'] },
  'before-commit': { since: '0.2', detail: ['value'] },
  'long-press': { since: '0.2', detail: ['day'] },
};

/** Checks an emitted event against the manifest; returns the missing detail keys. */
export function manifestViolations(name: string, detail: object): string[] {
  const entry = eventStabilityManifest[name];
  if (!entry) return [`unknown event ${name}`];
  return entry.detail.filter((key) => !(key in detail));
}

export interface PickerCapabilities {
  features: readonly string[];
  has(feature: string): boolean;
}
export function createCapabilities(
  features: readonly string[],
): PickerCapabilities {
  const set = new Set(features);
  return { features: [...set].sort(), has: (f) => set.has(f) };
}

export interface RtlFinding {
  selector: string;
  problem: string;
}
/** Flags physical left/right values in computed-style records; logical properties pass. */
export function auditRtl(
  records: readonly { selector: string; styles: Record<string, string> }[],
): RtlFinding[] {
  const physical =
    /^(margin|padding)-(left|right)$|^(left|right)$|^border-(left|right)/;
  const out: RtlFinding[] = [];
  for (const { selector, styles } of records)
    for (const [prop, value] of Object.entries(styles)) {
      if (physical.test(prop) && value !== '0px' && value !== 'auto')
        out.push({ selector, problem: `${prop}: ${value} is physical` });
      if (prop === 'text-align' && /^(left|right)$/.test(value))
        out.push({
          selector,
          problem: `text-align ${value} ignores direction`,
        });
    }
  return out;
}

export interface A11yFinding {
  rule: string;
  target: string;
}
/** Minimal a11y runner over plain element descriptors: names, roles, grid structure. */
export function runA11yChecks(
  nodes: readonly {
    target: string;
    role?: string;
    name?: string;
    tag: string;
  }[],
): A11yFinding[] {
  const out: A11yFinding[] = [];
  for (const n of nodes) {
    const interactive =
      ['button', 'input'].includes(n.tag) ||
      n.role === 'button' ||
      n.role === 'gridcell';
    if (interactive && !n.name?.trim())
      out.push({ rule: 'accessible-name', target: n.target });
    if (n.role === 'gridcell' && !n.target.includes('row'))
      out.push({ rule: 'gridcell-in-row', target: n.target });
  }
  return out;
}
