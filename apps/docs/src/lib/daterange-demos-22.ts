import {
  adapterEventName,
  auditCspSource,
  cdnSnippet,
  createEngineRegistry,
  createLazyLoader,
  detectCapabilities,
  formEntries,
  importFor,
  isServerSerializable,
  metaFrameworkRecipe,
  neededPolyfills,
  normalizePayload,
  overlayStrategy,
  renderStaticMonth,
  resolveToday,
  runAdapterConformance,
  scopedTagName,
  themeVariables,
  usageSnippet,
} from '@warlockcode/warui';
import type { Framework } from '@warlockcode/warui';
import { toolDemos } from './daterange-tool-demo.js';

const fws: Framework[] = ['wc', 'react', 'vue', 'angular', 'svelte', 'solid'];
const range = { start: '2024-03-11', end: '2024-03-14' };
const raws: Record<Framework, unknown> = {
  wc: { detail: range },
  react: { detail: range },
  vue: [range.start, range.end],
  angular: range,
  svelte: { detail: range },
  solid: { detail: range },
};
const caps = {
  popover: false,
  anchorPositioning: false,
  intl: true,
  formAssociated: true,
};

export const rows22 = {
  'DATE-A23-F01': [
    'Web component baseline usage',
    'Plain HTML and a listener.',
    () => usageSnippet('wc'),
  ],
  'DATE-A23-F02': [
    'CDN usage',
    'Script tag plus import map for a pinned version.',
    () => cdnSnippet('1.0.0'),
  ],
  'DATE-A23-F03': [
    'React controlled and uncontrolled',
    'Both usage forms.',
    () => [usageSnippet('react', { controlled: true }), usageSnippet('react')],
  ],
  'DATE-A23-F04': [
    'Vue v-model',
    'v-model binding snippet.',
    () => usageSnippet('vue'),
  ],
  'DATE-A23-F05': [
    'Angular forms integration',
    'ngModel binding snippet.',
    () => usageSnippet('angular'),
  ],
  'DATE-A23-F06': [
    'Svelte two-way binding',
    'bind:value snippet.',
    () => usageSnippet('svelte'),
  ],
  'DATE-A23-F07': [
    'Solid signals',
    'Signal-driven snippet.',
    () => usageSnippet('solid'),
  ],
  'DATE-A23-F08': [
    'Unified value model across adapters',
    'Every adapter payload normalises to one shape.',
    () =>
      fws.map((f) => ({
        f,
        event: adapterEventName(f),
        payload: normalizePayload(f, raws[f]),
      })),
  ],
  'DATE-A23-F09': [
    'Custom day cell in every framework',
    'Cell template snippets.',
    () => fws.map((f) => usageSnippet(f, { cell: true })),
  ],
  'DATE-A23-F10': [
    'Native form participation',
    'Entries the element submits.',
    () => formEntries('stay', range),
  ],
  'DATE-A23-F11': [
    'Styling across shadow DOM',
    'Tokens become custom properties.',
    () => themeVariables({ accent: 'var(--theme-accent)', radius: '6px' }),
  ],
  'DATE-A23-F12': [
    'Tree-shakable entry points',
    'Import only what you use.',
    () =>
      ['picker', 'presets', 'zones', 'nope'].map(
        (f) => importFor(f) ?? 'unknown',
      ),
  ],
  'DATE-A23-F13': [
    'Lazy locale chunks',
    'The loader fetches each locale once.',
    async () => {
      let calls = 0;
      const l = createLazyLoader(async (k) => (calls++, { locale: k }));
      await Promise.all([l.get('de'), l.get('de'), l.get('fr')]);
      return { calls, loaded: [l.has('de'), l.has('ja')] };
    },
  ],
  'DATE-A23-F14': [
    'On-demand panel loading',
    'The panel module loads on first open only.',
    async () => {
      let loads = 0;
      const panel = createLazyLoader(async () => (loads++, 'panel'));
      await panel.get('calendar');
      await panel.get('calendar');
      return { loads };
    },
  ],
  'DATE-A23-F15': [
    'Deterministic SSR',
    'Same input, same markup.',
    () =>
      renderStaticMonth('2024-02-01') === renderStaticMonth('2024-02-01') &&
      renderStaticMonth('2024-02-01').slice(0, 80),
  ],
  'DATE-A23-F16': [
    'Hydration-safe today',
    'Server today until hydrated.',
    () => [
      resolveToday('2024-03-15', '2024-03-16', false),
      resolveToday('2024-03-15', '2024-03-16', true),
    ],
  ],
  'DATE-A23-F17': [
    'React Server Component boundaries',
    'Functions cannot cross the boundary.',
    () => [
      isServerSerializable({ value: range }),
      isServerSerializable({ onChange: () => 1 }),
    ],
  ],
  'DATE-A23-F18': [
    'Meta-framework recipes',
    'One recipe per framework.',
    () =>
      ['next', 'nuxt', 'astro', 'sveltekit'].map((n) => metaFrameworkRecipe(n)),
  ],
  'DATE-A23-F19': [
    'Overlay layering',
    'Top layer when supported, portal otherwise.',
    () => [overlayStrategy({ ...caps, popover: true }), overlayStrategy(caps)],
  ],
  'DATE-A23-F20': [
    'Live capability report',
    'Probed from this browser.',
    () => detectCapabilities(),
  ],
  'DATE-A23-F21': [
    'Opt-in polyfills',
    'Only missing capabilities are listed.',
    () => neededPolyfills(caps),
  ],
  'DATE-A23-F22': [
    'Strict CSP and Trusted Types',
    'The audit flags forbidden constructs.',
    () => auditCspSource("el.innerHTML = x; eval('1')"),
  ],
  'DATE-A23-F23': [
    'Scoped registration',
    'Versioned tag names coexist.',
    () => ['1.2.0', '2.0.0'].map((v) => scopedTagName(v)),
  ],
  'DATE-A23-F24': [
    'Pluggable date engine',
    'Register and resolve an engine.',
    () => {
      const r = createEngineRegistry();
      r.register({ name: 'strict', parse: () => undefined });
      return {
        names: r.names(),
        fallback: r.resolve('missing').name,
        strict: r.resolve('strict').parse('2024-03-15') ?? 'undefined',
      };
    },
  ],
  'DATE-A23-F25': [
    'Cross-adapter conformance',
    'The same scenario on every adapter.',
    () => {
      const adapter = (s: string[]) => ({
        start: [...s].sort()[0],
        end: [...s].sort().at(-1),
      });
      return runAdapterConformance(
        {
          react: adapter,
          vue: adapter,
          ng: (s) => ({ start: s[0], end: s[1] }),
        },
        ['2024-03-05', '2024-03-01'],
      );
    },
  ],
} satisfies Record<string, [string, string, () => unknown]>;

const built = toolDemos(rows22);
export const rangeDemos22 = built.demos;
export const rangeRuns22 = built.runs;
