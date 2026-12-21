/**
 * Headless performance toolkit for the time picker: import graph, size budgets,
 * module registry, formatter cache, lazy popup, retention, virtual windows,
 * disabled-range index, render counting, slot memoization, input scheduling,
 * layout batching, SSR-safe output, hydration, shared resources, diagnostics and
 * benchmarks. Pure and clock-injectable so every behaviour is testable.
 */

// ---- F01 / F02 / F03 / F04 ---------------------------------------------------

export type TimeModuleName =
  'core' | 'seconds' | 'meridiem' | 'range' | 'clock-face';


const MODULE_DEPENDENCIES: Readonly<
  Record<TimeModuleName, readonly TimeModuleName[]>
> = {
  core: [],
  seconds: ['core'],
  meridiem: ['core'],
  range: ['core', 'seconds'],
  'clock-face': ['core'],
};


/** The modules a bundler keeps when the given optional modules are imported. */
export function getTimeImportGraph(optional: readonly TimeModuleName[]): {
  included: TimeModuleName[];
  excluded: TimeModuleName[];
} {
  const included = new Set<TimeModuleName>(['core']);
  const visit = (m: TimeModuleName): void => {
    if (included.has(m) && m !== 'core') return;
    included.add(m);
    MODULE_DEPENDENCIES[m].forEach(visit);
  };
  optional.forEach(visit);
  const all = Object.keys(MODULE_DEPENDENCIES) as TimeModuleName[];
  return {
    included: all.filter((m) => included.has(m)),
    excluded: all.filter((m) => !included.has(m)),
  };
}


export interface TimeSizeEntry {
  readonly name: string;
  readonly bytes: number;
}


/** Returns each module size with its budget and ok or over status. */
export function getTimeSizeBudgetReport(
  entries: readonly TimeSizeEntry[],
  budgets: Readonly<Record<string, number>>,
): {
  name: string;
  bytes: number;
  budget: number | undefined;
  status: 'ok' | 'OVER' | 'NO BUDGET';
}[] {
  return entries.map(({ name, bytes }) => {
    const budget = budgets[name];
    return {
      name,
      bytes,
      budget,
      status:
        budget === undefined ? 'NO BUDGET' : bytes > budget ? 'OVER' : 'ok',
    };
  });
}


export const timePickerDependencies = {
  dependencies: [] as readonly string[],
  peerDependencies: {
    vanilla: [] as readonly string[],
    react: ['react'],
    vue: ['vue'],
    angular: ['@angular/core'],
    svelte: ['svelte'],
  } as Readonly<Record<string, readonly string[]>>,
  platformApis: [
    'Intl.DateTimeFormat',
    'Intl.Locale',
    'Intl.DateTimeFormat.prototype.formatToParts',
    'ResizeObserver',
    'IntersectionObserver',
  ] as readonly string[],
};


export interface TimeModule {
  readonly name: string;
  install(target: TimeModuleTarget): void;
}

export interface TimeModuleTarget {
  readonly installed: string[];
}


const globalModules = new Map<string, TimeModule>();

/** Stores a time module in the global registry under its name. */
export function setTimeModule(module: TimeModule): void {
  globalModules.set(module.name, module);
}

/** A picker core that only has the modules it was given. */
export function createTimeModularPicker(
  modules: readonly (string | TimeModule)[] = [],
): TimeModuleTarget {
  const target: TimeModuleTarget = { installed: [] };
  for (const m of modules) {
    const resolved = typeof m === 'string' ? globalModules.get(m) : m;
    if (!resolved)
      throw new Error(
        `Unknown time picker module "${typeof m === 'string' ? m : 'object'}"`,
      );
    resolved.install(target);
    target.installed.push(resolved.name);
  }
  return target;
}
