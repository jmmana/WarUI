import type { WarPivotGridAggregator } from './pivot-aggregators-types.js';
import { builtIns, PIVOT_BUILT_IN_AGGREGATES } from './pivot-aggregators-builtin.js';

/** Registry of the aggregators known to one engine. */
export class PivotAggregatorRegistry {
  private readonly custom = new Map<string, WarPivotGridAggregator>();

  /** Registers a custom aggregator; inconsistent definitions throw. */
  register(
    name: string,
    definition: WarPivotGridAggregator,
    options: { override?: boolean } = {},
  ): void {
    if (!name) throw new Error('Aggregator name must not be empty');
    if (name in builtIns && !options.override)
      throw new Error(
        `"${name}" is a built-in aggregator; pass override: true to replace it`,
      );
    for (const fn of ['init', 'add', 'result'] as const)
      if (typeof definition[fn] !== 'function')
        throw new Error(`Aggregator "${name}" needs a ${fn} function`);
    const caps = definition.capabilities ?? {};
    if (caps.remove && typeof definition.remove !== 'function')
      throw new Error(
        `Aggregator "${name}" declares capabilities.remove but has no remove function`,
      );
    if (caps.merge && typeof definition.merge !== 'function')
      throw new Error(
        `Aggregator "${name}" declares capabilities.merge but has no merge function`,
      );
    if (!caps.remove && typeof definition.remove === 'function')
      throw new Error(
        `Aggregator "${name}" has a remove function but does not declare capabilities.remove`,
      );
    this.custom.set(name, definition);
  }

  /** Removes a custom aggregator; returns whether it existed. */
  unregister(name: string): boolean {
    return this.custom.delete(name);
  }

  has(name: string): boolean {
    return this.custom.has(name);
  }

  get(name: string): WarPivotGridAggregator | undefined {
    return this.custom.get(name) ?? builtIns[name];
  }

  /** Read-only listing of every aggregator name. */
  list(): readonly string[] {
    return [...PIVOT_BUILT_IN_AGGREGATES, ...this.custom.keys()];
  }

  canRemove(name: string): boolean {
    return !!this.get(name)?.capabilities?.remove;
  }
}
