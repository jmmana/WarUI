/** The keys of the link actions, and the ends a link being made will join. */
import type { GanttLinkType } from '@warlockcode/warui-core/gantt/types';
import { devWarn } from '../../base/dev-warn.js';
import type { WarGanttLinkKeys } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const KEYS: WarGanttLinkKeys = {
  link: 'l',
  create: 'Enter',
  cancel: 'Escape',
  next: 'Alt+ArrowDown',
  previous: 'Alt+ArrowUp',
  start: 's',
  finish: 'f',
};

interface KeyPress {
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
}

const checked = new WeakSet<object>();

/** Says once that two actions were given the same key; the first one wins. */
function handleClash(own: object, keys: WarGanttLinkKeys): void {
  if (checked.has(own)) return;
  checked.add(own);
  const seen = new Map<string, string>();
  for (const [action, binding] of Object.entries(keys) as [string, string][]) {
    const other = seen.get(binding.toLowerCase());
    if (other)
      devWarn(
        'war-gantt-chart',
        `linkKeyBindings gives "${binding}" to "${other}" and "${action}".`,
      );
    else seen.set(binding.toLowerCase(), action);
  }
}

/** The bindings in use: the defaults with `linkKeyBindings` over them. */
export function getLinkKeys(host: WarGanttChart): WarGanttLinkKeys {
  const own = host.linkKeyBindings;
  if (!own) return KEYS;
  const keys = { ...KEYS, ...own };
  handleClash(own, keys);
  return keys;
}

/** True when the press is the binding, as `l` or `Alt+ArrowDown`. */
export function isBinding(press: KeyPress, binding: string): boolean {
  const parts = binding.split('+');
  const key = parts.pop() || '+';
  const held = new Set(parts.map((part) => part.toLowerCase()));
  return (
    press.key.toLowerCase() === key.toLowerCase() &&
    press.altKey === held.has('alt') &&
    press.ctrlKey === held.has('ctrl') &&
    press.metaKey === held.has('meta') &&
    // A capital letter is the same key.
    (key.length === 1 || press.shiftKey === held.has('shift'))
  );
}

/** True for a key that means something while a link is being made. */
export function isLinkModeKey(host: WarGanttChart, press: KeyPress): boolean {
  const { link, create, cancel, start, finish } = getLinkKeys(host);
  return (
    /^([1-4]|Delete)$/.test(press.key) ||
    [link, create, cancel, start, finish].some((key) => isBinding(press, key))
  );
}

/** The ends chosen so far: the first choice is the source's, then the target's. */
const ends = new WeakMap<WarGanttChart, { ends: string[]; next: number }>();

/** Forgets the ends chosen for the link just made or given up. */
export function handleLinkEndsReset(host: WarGanttChart): void {
  ends.delete(host);
}

/** The type a link being made will have; `FS` until an end is chosen. */
export function getPendingType(host: WarGanttChart): GanttLinkType {
  return (ends.get(host)?.ends.join('') ?? 'FS') as GanttLinkType;
}

/** Chooses one end, and returns the type that makes. */
export function setPendingEnd(
  host: WarGanttChart,
  end: 'S' | 'F',
): GanttLinkType {
  const chosen = ends.get(host) ?? { ends: ['F', 'S'], next: 0 };
  chosen.ends[chosen.next] = end;
  chosen.next = 1 - chosen.next;
  ends.set(host, chosen);
  return getPendingType(host);
}
