/** Long press and release audits of the range picker, for apps and tests. */
import type { RtlFinding, A11yFinding } from './range-more.js';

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

/** Format inclusive end. */
export function formatInclusiveEnd(end: string): string {
  return new Date(Date.parse(`${end}T00:00Z`) - 86_400_000)
    .toISOString()
    .slice(0, 10);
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
export function getManifestViolations(name: string, detail: object): string[] {
  const entry = eventStabilityManifest[name];
  if (!entry) return [`unknown event ${name}`];
  return entry.detail.filter((key) => !(key in detail));
}

/** Flags physical left/right values in computed-style records; logical properties pass. */
export function getRtlFindings(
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

/** Minimal a11y runner over plain element descriptors: names, roles, grid structure. */
export function getA11yFindings(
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
