import type { WarAccordionFramework } from './accordion-docs-quickstart.js';
import type { WarAccordionManifest } from './accordion-docs-migration.js';

export interface WarAccordionTypeDiagnostic { message: string; token: string; suggestion?: string }


/** Runs get distance. */
const getDistance = (a: string, b: string): number => {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const tmp = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length]!;
};


/** Type-checks a template snippet against the manifest: unknown attributes and events get a "did you mean" hint. */
export function getAccordionTemplateDiagnostics(
  framework: WarAccordionFramework,
  template: string,
  manifest: WarAccordionManifest,
): WarAccordionTypeDiagnostic[] {
  const decl = manifest.modules[0]!.declarations[0]!;
  const attrs = new Set(decl.attributes.flatMap((a) => [a.name, a.fieldName]));
  const events = new Set(decl.events.map((e) => e.name));
  const tag = framework === 'react' || framework === 'vue' ? 'WarAccordionList' : framework === 'angular' ? 'war-accordion-list-angular' : 'war-accordion-list';
  const open = new RegExp(`<${tag}\\b([^>]*)>`).exec(template);
  if (!open) return [{ message: `No <${tag}> element found`, token: tag }];
  const out: WarAccordionTypeDiagnostic[] = [];
  const suggest = (token: string, pool: Iterable<string>): string | undefined =>
    [...pool].map((p) => [p, getDistance(token, p)] as const).sort((a, b) => a[1] - b[1]).find(([, d]) => d <= 2)?.[0];
  for (const m of open[1]!.matchAll(/([@:(\[]?[\w.-]+[)\]]?)(?:=|\s|$)/g)) {
    const raw = m[1]!;
    const event = /^(@|\(|on)/.exec(raw) ? raw.replace(/^[@(]|\)$|^on/g, '').replace(/^war-?/i, '') : undefined;
    if (event !== undefined) {
      const name = `war-${event.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()}`;
      if (!events.has(name)) out.push({ message: `Unknown event ${raw}`, token: raw, suggestion: suggest(name, events) });
      continue;
    }
    const name = raw.replace(/^[:[]|\]$/g, '');
    if (name && !attrs.has(name) && !['class', 'id', 'style', 'slot', 'aria-label', 'data-testid'].includes(name))
      out.push({ message: `Unknown attribute ${name}`, token: name, suggestion: suggest(name, attrs) });
  }
  return out;
}


export interface WarAccordionTelemetryCounters { network: number; storage: number; beacons: number; cookies: number }

export interface WarAccordionTelemetryMonitor {
  counters(): WarAccordionTelemetryCounters;
  reset(): void;
  stop(): void;
}


/** Counts network requests, storage writes, beacons and cookie writes while it runs; patched APIs are restored on stop. */
export function createTelemetryMonitor(): WarAccordionTelemetryMonitor {
  const c: WarAccordionTelemetryCounters = { network: 0, storage: 0, beacons: 0, cookies: 0 };
  const restore: (() => void)[] = [];
  let isStopped = false;
  const g = globalThis as unknown as Record<string, unknown>;
  const wrap = (target: Record<string, unknown> | undefined, key: string, counter: keyof WarAccordionTelemetryCounters): void => {
    const original = target?.[key];
    if (!target || typeof original !== 'function') return;
    target[key] = function (this: unknown, ...args: unknown[]) {
      if (!isStopped) c[counter] += 1;
      return (original as (...a: unknown[]) => unknown).apply(this, args);
    };
    restore.push(() => { target[key] = original; });
  };
  wrap(g, 'fetch', 'network');
  wrap((g.XMLHttpRequest as { prototype: Record<string, unknown> } | undefined)?.prototype, 'send', 'network');
  wrap(g.navigator as Record<string, unknown> | undefined, 'sendBeacon', 'beacons');
  const storages = new Set(
    ['localStorage', 'sessionStorage'].map((name) => Object.getPrototypeOf(g[name]) as Record<string, unknown> | null).filter((p): p is Record<string, unknown> => p !== null && p !== Object.prototype),
  );
  for (const proto of storages) wrap(proto, 'setItem', 'storage');
  let descriptor: PropertyDescriptor | undefined;
  for (let o: object | null = typeof document === 'undefined' ? null : document; o && !descriptor; o = Object.getPrototypeOf(o) as object | null)
    descriptor = Object.getOwnPropertyDescriptor(o, 'cookie');
  if (descriptor?.set) {
    /* eslint-disable @typescript-eslint/unbound-method */
    const { set } = descriptor;
    const read = descriptor.get;
    /* eslint-enable @typescript-eslint/unbound-method */
    Object.defineProperty(document, 'cookie', { configurable: true, get: () => read?.call(document) as string, set: (v: string) => { if (!isStopped) c.cookies += 1; set.call(document, v); } });
    restore.push(() => { delete (document as unknown as Record<string, unknown>).cookie; });
  }
  return {
    counters: () => ({ ...c }),
    reset: () => { c.network = 0; c.storage = 0; c.beacons = 0; c.cookies = 0; },
    stop: () => {
      isStopped = true;
      restore.splice(0).forEach((r) => r());
    },
  };
}
export { getAccordionTemplateDiagnostics as checkAccordionTemplate };
