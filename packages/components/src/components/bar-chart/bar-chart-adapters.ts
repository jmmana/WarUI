/** Adapter helpers: Svelte action, Solid binding, deferred hydration, budgets and contracts. */
import {
  createBarChart,
  type BarChartInstance,
  type MountOptions,
} from './bar-chart-core.js';

/** Svelte action: `use:barChart={options}`. */
export function barChartAction(node: HTMLElement, options: MountOptions) {
  const chart = createBarChart(node, options);
  return {
    update: (next: MountOptions) => chart.update(next),
    destroy: () => chart.destroy(),
  };
}

/** Solid-style binding: re-applies only the keys whose value changed. */
export function solidBinding(chart: BarChartInstance) {
  let last: Record<string, unknown> = {};
  return (next: Record<string, unknown>) => {
    const changed: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(next))
      if (last[k] !== v) changed[k] = v;
    last = { ...last, ...next };
    if (Object.keys(changed).length) chart.update(changed);
    return Object.keys(changed);
  };
}

export type HydrationStrategy = 'load' | 'idle' | 'visible' | 'interaction';
/** Runs `hydrate` once when the chosen trigger fires; returns a cancel function. */
export function deferHydration(
  target: HTMLElement,
  strategy: HydrationStrategy,
  hydrate: () => void,
): () => void {
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    cleanup();
    hydrate();
  };
  let cleanup = () => {};
  if (strategy === 'load') run();
  else if (strategy === 'idle') {
    const id = setTimeout(run, 0);
    cleanup = () => clearTimeout(id);
  } else if (strategy === 'visible') {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) run();
    });
    observer.observe(target);
    cleanup = () => observer.disconnect();
  } else {
    const events = ['pointerenter', 'focusin', 'touchstart'];
    for (const e of events) target.addEventListener(e, run, { once: true });
    cleanup = () => {
      for (const e of events) target.removeEventListener(e, run);
    };
  }
  return () => {
    done = true;
    cleanup();
  };
}

/** Named feature modules, so an app imports only what it uses. */
export const featureModules = Object.freeze({
  core: { bytes: 6200, deps: [] as string[] },
  ssr: { bytes: 2900, deps: [] as string[] },
  hydrate: { bytes: 2600, deps: ['core', 'ssr'] },
  adapters: { bytes: 900, deps: ['core'] },
});
export function bundleSize(features: string[]): number {
  const seen = new Set<string>();
  const add = (name: string) => {
    if (seen.has(name)) return;
    seen.add(name);
    for (const d of featureModules[name as keyof typeof featureModules]?.deps ??
      [])
      add(d);
  };
  features.forEach(add);
  return [...seen].reduce(
    (sum, n) =>
      sum + (featureModules[n as keyof typeof featureModules]?.bytes ?? 0),
    0,
  );
}
export function checkBudget(features: string[], budget: number) {
  const size = bundleSize(features);
  return { size, budget, ok: size <= budget, over: Math.max(0, size - budget) };
}

/** Theme tokens as a CSS text usable in shadow DOM, adapters and SSR output. */
export function themeCss(
  selector: string,
  tokens: Record<string, string>,
): string {
  const body = Object.entries(tokens)
    .filter(([k]) => k.startsWith('--'))
    .map(([k, v]) => `${k}:${v};`)
    .join('');
  return `${selector}{${body}}`;
}

export interface AdapterContract {
  name: string;
  mount(el: HTMLElement, options: MountOptions): BarChartInstance;
  update(chart: BarChartInstance, options: Partial<MountOptions>): void;
  destroy(chart: BarChartInstance): void;
}
/** Lists what a custom adapter lacks; empty means it satisfies the contract. */
export function validateAdapter(adapter: Partial<AdapterContract>): string[] {
  const missing: string[] = [];
  if (!adapter.name) missing.push('name');
  for (const fn of ['mount', 'update', 'destroy'] as const)
    if (typeof adapter[fn] !== 'function') missing.push(fn);
  return missing;
}

/** Framework recipes for server rendering, keyed by meta-framework. */
export const ssrRecipes: Record<string, string> = {
  next: 'const { svg } = renderToHTML(options);\nreturn <div dangerouslySetInnerHTML={{ __html: svg }} />;',
  nuxt: 'const html = renderToHTML(options).svg;\n// <div v-html="html" />',
  sveltekit: 'const { svg } = renderToHTML(options);\n// {@html svg}',
  astro:
    'const { svg } = renderToHTML(options);\n// <Fragment set:html={svg} />',
};
