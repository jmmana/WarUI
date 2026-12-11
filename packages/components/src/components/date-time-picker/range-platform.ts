/** Framework adapters, SSR, loading and compatibility helpers for the range picker (DATE-A23). */
import { addDays, parseIso, type IsoRange } from './range-tools-core.js';

export type Framework = 'wc' | 'react' | 'vue' | 'angular' | 'svelte' | 'solid';

/** F01/F03-F07/F09: usage snippet for each framework. */
export function usageSnippet(
  framework: Framework,
  options: { controlled?: boolean; cell?: boolean } = {},
): string {
  const cell = options.cell;
  switch (framework) {
    case 'wc':
      return `<war-date-time-picker selection="range"></war-date-time-picker>\n<script type="module">\n  el.addEventListener('war-change', (e) => console.log(e.detail));\n</script>`;
    case 'react':
      return options.controlled
        ? `<WarDateTimePicker selection="range" value={range} onWarChange={(e) => setRange(e.detail)}${cell ? ' renderCell={(d) => <b>{d.day}</b>}' : ''} />`
        : `<WarDateTimePicker selection="range" defaultValue={initial} />`;
    case 'vue':
      return `<WarDateTimePicker selection="range" v-model="range"${cell ? '>\n  <template #cell="{ day }"><b>{{ day }}</b></template>\n</WarDateTimePicker' : ' /'}>`;
    case 'angular':
      return `<war-date-time-picker selection="range" [(ngModel)]="range"${cell ? ' [cellTemplate]="cellTpl"' : ''}></war-date-time-picker>`;
    case 'svelte':
      return `<WarDateTimePicker selection="range" bind:value={range}${cell ? '>\n  {#snippet cell(day)}<b>{day}</b>{/snippet}\n</WarDateTimePicker' : ' /'}>`;
    case 'solid':
      return `const [range, setRange] = createSignal();\n<WarDateTimePicker selection="range" value={range()} onWarChange={(e) => setRange(e.detail)} />`;
  }
}

/** F02: script tag and import-map usage from a CDN. */
export function cdnSnippet(
  version: string,
  base = 'https://cdn.example.com',
): string {
  const url = `${base}/@warlockcode/warui@${version}`;
  return `<script type="importmap">{"imports":{"@warlockcode/warui":"${url}/index.js"}}</script>\n<script type="module" src="${url}/index.js"></script>`;
}

const EVENT_NAMES: Record<Framework, string> = {
  wc: 'war-change',
  react: 'onWarChange',
  vue: 'update:modelValue',
  angular: 'warChange',
  svelte: 'onwarchange',
  solid: 'onWarChange',
};
/** F08: native event name each adapter uses for the same canonical change. */
export const adapterEventName = (f: Framework): string => EVENT_NAMES[f];

/** F08: every adapter's payload normalises to the same range shape. */
export function normalizePayload(f: Framework, raw: unknown): IsoRange {
  const pick = (v: unknown): IsoRange => {
    if (Array.isArray(v)) return { start: v[0] as string, end: v[1] as string };
    const o = (v ?? {}) as IsoRange;
    return { start: o.start, end: o.end };
  };
  if (
    f === 'wc' ||
    f === 'react' ||
    f === 'solid' ||
    f === 'angular' ||
    f === 'svelte'
  )
    return pick((raw as { detail?: unknown })?.detail ?? raw);
  return pick(raw);
}

/** F10: form entries a form-associated element submits. */
export function formEntries(name: string, range: IsoRange): [string, string][] {
  return [
    [`${name}-start`, range.start ?? ''],
    [`${name}-end`, range.end ?? ''],
  ];
}

/** F11: custom properties that pierce the shadow root. */
export function themeVariables(tokens: Record<string, string>): string {
  return Object.entries(tokens)
    .map(([k, v]) => `--war-${k}: ${v};`)
    .join(' ');
}

/** F12: the entry point that holds a feature, so bundlers pull only it. */
const ENTRIES: Record<string, string> = {
  picker: '@warlockcode/warui/date-time-picker',
  presets: '@warlockcode/warui/date-time-picker/presets',
  zones: '@warlockcode/warui/date-time-picker/zones',
};
export function importFor(feature: string): string | undefined {
  return ENTRIES[feature];
}

/** F13/F14: loader that fetches once and reuses the result. */
export function createLazyLoader<T>(load: (key: string) => Promise<T>) {
  const cache = new Map<string, Promise<T>>();
  return {
    get(key: string): Promise<T> {
      if (!cache.has(key)) cache.set(key, load(key));
      return cache.get(key)!;
    },
    has: (key: string) => cache.has(key),
  };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** F15: deterministic static markup of one month, identical on server and client. */
export function renderStaticMonth(monthStart: string): string {
  const first = new Date(parseIso(monthStart) ?? 0);
  const days = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const cells = Array.from({ length: days }, (_, i) => {
    const iso = addDays(monthStart, i);
    return `<button data-date="${esc(iso)}">${i + 1}</button>`;
  });
  return `<div role="grid">${cells.join('')}</div>`;
}

/** F16: the server-rendered "today" wins until hydration is done. */
export function resolveToday(
  serverToday: string,
  clientToday: string,
  hydrated: boolean,
): string {
  return hydrated ? clientToday : serverToday;
}

/** F17: which props can cross a React Server Component boundary. */
export function isServerSerializable(value: unknown): boolean {
  if (typeof value === 'function' || typeof value === 'symbol') return false;
  if (value && typeof value === 'object')
    return Object.values(value).every(isServerSerializable);
  return true;
}

/** F18: recipe names per meta framework. */
const RECIPES: Record<string, string> = {
  next: "Mark the wrapper 'use client' and import the element in an effect.",
  nuxt: 'Register the element in a client-only plugin.',
  astro: 'Use client:only on the island that renders the picker.',
  sveltekit: 'Import inside onMount to avoid server evaluation.',
};
export const metaFrameworkRecipe = (name: string): string | undefined =>
  RECIPES[name];

export interface Capabilities {
  popover: boolean;
  anchorPositioning: boolean;
  intl: boolean;
  formAssociated: boolean;
}
/** F20: live capability report from a feature probe object (defaults to globalThis). */
export function detectCapabilities(
  env: Record<string, unknown> = globalThis,
): Capabilities {
  const proto =
    (env.HTMLElement as { prototype?: object } | undefined)?.prototype ?? {};
  return {
    popover: 'showPopover' in proto,
    anchorPositioning: Boolean(
      (
        env.CSS as { supports?: (q: string) => boolean } | undefined
      )?.supports?.('anchor-name: --a'),
    ),
    intl: typeof env.Intl === 'object',
    formAssociated: typeof env.ElementInternals !== 'undefined',
  };
}

/** F19: choose the overlay strategy from capabilities. */
export const overlayStrategy = (c: Capabilities): 'top-layer' | 'portal' =>
  c.popover ? 'top-layer' : 'portal';

/** F21: opt-in polyfills the capability report calls for. */
export function neededPolyfills(c: Capabilities): string[] {
  const out: string[] = [];
  if (!c.popover) out.push('popover');
  if (!c.anchorPositioning) out.push('anchor-positioning');
  return out;
}

/** F22: scan source for constructs strict CSP or Trusted Types forbid. */
export function auditCspSource(source: string): string[] {
  const rules: [string, RegExp][] = [
    ['eval', /\beval\s*\(/],
    ['new-function', /new\s+Function\s*\(/],
    ['inner-html', /\.innerHTML\s*=/],
    ['inline-style-attr', /setAttribute\(\s*['"]style['"]/],
    ['document-write', /document\.write\s*\(/],
  ];
  return rules.filter(([, re]) => re.test(source)).map(([n]) => n);
}

/** F23: tag name that lets several versions coexist. */
export function scopedTagName(
  version: string,
  base = 'war-date-time-picker',
): string {
  return `${base}-v${version.replace(/\./g, '-')}`;
}

export interface DateEngine {
  name: string;
  parse: (iso: string) => number | undefined;
}
/** F24: pluggable date engines. */
export function createEngineRegistry() {
  const engines = new Map<string, DateEngine>([
    ['native', { name: 'native', parse: parseIso }],
  ]);
  return {
    register: (e: DateEngine) => engines.set(e.name, e),
    resolve: (name: string) => engines.get(name) ?? engines.get('native')!,
    names: () => [...engines.keys()],
  };
}

/** F25: runs one scenario against every adapter and reports mismatches. */
export function runAdapterConformance(
  adapters: Record<string, (scenario: string[]) => IsoRange>,
  scenario: string[],
): { equal: boolean; results: Record<string, IsoRange> } {
  const results = Object.fromEntries(
    Object.entries(adapters).map(([k, run]) => [k, run(scenario)]),
  );
  const first = JSON.stringify(Object.values(results)[0]);
  return {
    equal: Object.values(results).every((r) => JSON.stringify(r) === first),
    results,
  };
}
