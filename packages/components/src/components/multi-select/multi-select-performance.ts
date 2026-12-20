import type { MultiSelectAdvisory } from './ms-perf.js';
import type { MultiSelectHost } from './multi-select-host.js';
import type { WarMultiSelect } from './war-multi-select.js';
import { multiSelectAdvisories } from './ms-perf.js';

/** Executes mark for WarMultiSelect. */
export function mark(host: MultiSelectHost, name: string): void {
  if (!host.perfMarks || typeof performance === 'undefined') return;
  const full = `${host.markPrefix}:${name}`;
  performance.mark(full);
  host.perfNames.add(full);
}

/** Executes perfEntries for WarMultiSelect. */
export function perfEntries(host: MultiSelectHost): readonly string[] {
  return typeof performance === 'undefined'
    ? []
    : performance
        .getEntriesByType('mark')
        .map((e) => e.name)
        .filter((n) => host.perfNames.has(n));
}

/** Executes clearPerfMarks for WarMultiSelect. */
export function clearPerfMarks(host: MultiSelectHost): void {
  for (const n of host.perfNames) performance.clearMarks(n);
  host.perfNames.clear();
}

/** Executes advisories for WarMultiSelect. */
export function advisories(host: MultiSelectHost): MultiSelectAdvisory[] {
  if (!host.devWarnings) return [];
  const opts = Array.isArray(host.options) ? host.options : [];
  return multiSelectAdvisories({
    optionCount: host.results.length,
    virtual: host.virtualScroll,
    hasOptionKey: host.optionKey !== undefined,
    objectOptions: opts.some((o) => typeof o === 'object' && o !== null),
    debounce: host.debounce,
    remote: host.dataSource !== undefined,
  });
}
