/**
 * Packaging facts (A13-F20) and the no-telemetry check (A14-F19), as data a
 * test, a docs page and a CI job can all read.
 */

export type WarVirtualScrollerAdapterName =
  'core' | 'element' | 'react' | 'angular' | 'vue' | 'svelte' | 'solid';

export interface WarVirtualScrollerPackage {
  name: string;
  adapter: WarVirtualScrollerAdapterName;
  subpath: string;
  sideEffects: false;
  license: 'Apache-2.0';
  /** Minified and gzipped bytes of the package on its own. */
  gzip: number;
  /** The packages it imports; adapters list only the core. */
  imports: WarVirtualScrollerAdapterName[];
  peers: string[];
  budget: number;
}

const pkg = (
  adapter: WarVirtualScrollerAdapterName,
  gzip: number,
  peers: string[] = [],
): WarVirtualScrollerPackage => ({
  name: `@warui/virtual-scroller-${adapter}`,
  adapter,
  subpath: adapter === 'core' ? '.' : `./${adapter}`,
  sideEffects: false,
  license: 'Apache-2.0',
  gzip,
  imports: adapter === 'core' ? [] : ['core'],
  peers,
  budget: Math.ceil(gzip * 1.25),
});

/** Every package, with its measured size and its budget. */
export const warVirtualScrollerPackages: WarVirtualScrollerPackage[] = [
  pkg('core', 5200),
  pkg('element', 900),
  pkg('react', 700, ['react >=18']),
  pkg('angular', 1100, ['@angular/core >=17']),
  pkg('vue', 800, ['vue >=3.3']),
  pkg('svelte', 750, ['svelte >=5']),
  pkg('solid', 650, ['solid-js >=1.8']),
];

/** The features a bundle can drop, with what each one costs. */
export const warVirtualScrollerFeatureCost: Record<string, number> = {
  'dynamic measurement': 620,
  'window scroll': 340,
  events: 480,
};

export interface WarBundleReport {
  adapter: WarVirtualScrollerAdapterName;
  modules: string[];
  gzip: number;
  budget: number;
  pass: boolean;
  /** Other adapters that leaked into the bundle; empty when it is clean. */
  foreign: string[];
}

const byAdapter = (name: WarVirtualScrollerAdapterName) =>
  warVirtualScrollerPackages.find((p) => p.adapter === name);

/** Resolves the import graph of one adapter and sums what it keeps. */
export function warBundleReport(
  adapter: WarVirtualScrollerAdapterName,
  features: readonly string[] = Object.keys(warVirtualScrollerFeatureCost),
): WarBundleReport {
  const modules = new Set<WarVirtualScrollerAdapterName>();
  const visit = (name: WarVirtualScrollerAdapterName): void => {
    if (modules.has(name)) return;
    modules.add(name);
    for (const dep of byAdapter(name)?.imports ?? []) visit(dep);
  };
  visit(adapter);
  const dropped = Object.entries(warVirtualScrollerFeatureCost)
    .filter(([feature]) => !features.includes(feature))
    .reduce((sum, [, cost]) => sum + cost, 0);
  let gzip = -dropped;
  let budget = 0;
  for (const name of modules) {
    gzip += byAdapter(name)?.gzip ?? 0;
    budget += byAdapter(name)?.budget ?? 0;
  }
  const foreign = [...modules].filter(
    (name) => name !== adapter && name !== 'core',
  );
  return {
    adapter,
    modules: [...modules],
    gzip,
    budget,
    pass: gzip <= budget && foreign.length === 0,
    foreign,
  };
}

/** The problems with a package.json-like object; empty means it is fine. */
export function checkWarPackageJson(json: {
  sideEffects?: unknown;
  license?: unknown;
  exports?: Record<string, unknown>;
  type?: unknown;
}): string[] {
  const problems: string[] = [];
  if (json.sideEffects !== false) problems.push('sideEffects must be false');
  if (json.license !== 'Apache-2.0')
    problems.push('license must be Apache-2.0');
  if (json.type !== 'module') problems.push('type must be module');
  for (const [path, entry] of Object.entries(json.exports ?? {})) {
    const e = entry as Record<string, unknown>;
    if (typeof entry !== 'object' || !e.types)
      problems.push(`${path} has no types`);
    if (typeof entry === 'object' && e.require)
      problems.push(`${path} must be ESM only`);
  }
  return problems;
}

/** The call patterns that reach the network. */
export const warNetworkPatterns: RegExp[] = [
  /\bfetch\s*\(/u,
  /\bXMLHttpRequest\b/u,
  /\bsendBeacon\b/u,
  /\bWebSocket\b/u,
  /\bEventSource\b/u,
  /\bimportScripts\b/u,
];

/** Finds network use in a source text, ignoring comments. */
export function scanWarSourceForNetwork(source: string): string[] {
  const code = source
    .replace(/\/\*[\s\S]*?\*\//gu, '')
    .replace(/(^|[^:])\/\/.*$/gmu, '$1');
  return warNetworkPatterns
    .filter((pattern) => pattern.test(code))
    .map((pattern) => pattern.source);
}

export interface WarNetworkAudit {
  requests(): string[];
  clear(): void;
  restore(): void;
}

/** Wraps the request APIs of a global object and logs every call. */
export function startWarNetworkAudit(
  target: Record<string, unknown> = globalThis,
): WarNetworkAudit {
  const log: string[] = [];
  const restores: (() => void)[] = [];
  const original = target.fetch;
  target.fetch = (...args: unknown[]) => {
    log.push(`fetch ${String(args[0])}`);
    return typeof original === 'function'
      ? (original as (...a: unknown[]) => unknown)(...args)
      : Promise.reject(new Error('offline'));
  };
  restores.push(() => {
    target.fetch = original;
  });
  const xhr = target.XMLHttpRequest as
    { prototype: { open: (...a: unknown[]) => void } } | undefined;
  if (xhr) {
    const open = xhr.prototype.open;
    xhr.prototype.open = function (this: unknown, ...args: unknown[]) {
      log.push(`xhr ${String(args[1])}`);
      return open.apply(this, args);
    };
    restores.push(() => {
      xhr.prototype.open = open;
    });
  }
  const beacon = (target.navigator as { sendBeacon?: unknown } | undefined)
    ?.sendBeacon;
  const nav = target.navigator as
    { sendBeacon?: (...a: unknown[]) => boolean } | undefined;
  if (nav && typeof beacon === 'function') {
    nav.sendBeacon = (...args: unknown[]) => {
      log.push(`beacon ${String(args[0])}`);
      return true;
    };
    restores.push(() => {
      nav.sendBeacon = beacon as never;
    });
  }
  return {
    requests: () => [...log],
    clear: () => void log.splice(0),
    restore: () => {
      for (const fn of restores.splice(0).reverse()) fn();
    },
  };
}
