/** `descriptors` as a map by key, whether it was given as a map or as a list. */
import { devWarn } from '../../base/dev-warn.js';
import type {
  WarPropertyDescriptor,
  WarPropertyDescriptorEntry,
  WarPropertyDescriptors,
} from './property-grid-types.js';

export interface DescriptorSet {
  readonly map: WarPropertyDescriptors | undefined;
  /** The keys of a list, in the order given; absent for a map. */
  readonly keys?: readonly string[];
}

const sets = new WeakMap<object, DescriptorSet>();

/** A repeated key keeps its first place and its last descriptor. */
function createSet(list: readonly WarPropertyDescriptorEntry[]): DescriptorSet {
  const map: Record<string, WarPropertyDescriptor> = {};
  const keys = new Set<string>();
  for (const entry of list) {
    if (keys.has(entry.key))
      devWarn(
        'war-property-grid',
        `Two descriptors name "${entry.key}"; the last one is used.`,
      );
    keys.add(entry.key);
    map[entry.key] = { ...entry, label: entry.label ?? entry.key };
  }
  return { map, keys: [...keys] };
}

/** The descriptors by key; a list also keeps the order of its keys. */
export function getDescriptorSet(
  given:
    WarPropertyDescriptors | readonly WarPropertyDescriptorEntry[] | undefined,
): DescriptorSet {
  if (!Array.isArray(given))
    return { map: given as WarPropertyDescriptors | undefined };
  let set = sets.get(given);
  if (!set) sets.set(given, (set = createSet(given)));
  return set;
}
