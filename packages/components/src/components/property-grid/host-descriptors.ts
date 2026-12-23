/** Where the descriptors of a grid come from, and the one of a path. */
import { getDecoratedDescriptors } from './decorated.js';
import { getDescriptorSet, type DescriptorSet } from './descriptor-map.js';
import { getEffective, type EffectiveDescriptor } from './constraints.js';
import { getOverridden, getRuled } from './inference-rules.js';
import type {
  WarPropertyDescriptor,
  WarPropertyDescriptors,
} from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import type { Parent } from './property-row.js';

/**
 * `descriptors`, or else what the decorators of the bound class say;
 * `descriptorSource` puts the decorators first.
 */
export function getHostDescriptors(host: WarPropertyGrid): DescriptorSet {
  if (host.descriptors && host.descriptorSource !== 'decorators')
    return getDescriptorSet(host.descriptors);
  const target = host.value ?? host.heldValue ?? host.objects?.[0];
  const decorated = target ? getDecoratedDescriptors(target) : [];
  return getDescriptorSet(decorated.length ? decorated : host.descriptors);
}

/** The descriptor at a path, following nested and item descriptors. */
export function resolveDescriptor(
  map: WarPropertyDescriptors | undefined,
  path: readonly string[],
): EffectiveDescriptor {
  // A dotted key of a list names its path as a whole.
  const whole = path.join('.');
  if (map && Object.hasOwn(map, whole)) return getEffective(map[whole]!);
  let found: WarPropertyDescriptor = { properties: map };
  for (const key of path) {
    const { properties, items } = getEffective(found);
    found =
      items ??
      (properties && Object.hasOwn(properties, key) ? properties[key]! : {});
  }
  return getEffective(found);
}

/** The descriptor a commit checks a path against. */
export function getPathDescriptor(
  host: WarPropertyGrid,
  path: readonly string[],
): EffectiveDescriptor {
  const { map } = getHostDescriptors(host);
  return getEffective(getOverridden(host, path, resolveDescriptor(map, path)));
}

/** The descriptor of one child of a row, with the rules of the host. */
export function getChildDescriptor(
  host: WarPropertyGrid,
  parent: Parent,
  key: string,
): EffectiveDescriptor {
  const given =
    parent.items ??
    (parent.descriptors && Object.hasOwn(parent.descriptors, key)
      ? parent.descriptors[key]!
      : {});
  const path = [...parent.path, key];
  return getEffective(getRuled(host, path, given, parent.values));
}
