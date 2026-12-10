/**
 * Size budgets, in bytes, of each WarToast module after gzip. The numbers are
 * measured on the transpiled, comment-free source (a proxy for the shipped
 * file); a test in packages/themes fails when a module grows past its budget.
 * `core` is what every user pays; every `optional` module is separate and is
 * only included when imported.
 */
export interface WarToastModuleBudget {
  module: string;
  description: string;
  optional: boolean;
  gzipBudget: number;
}

export const toastSizeBudget: readonly WarToastModuleBudget[] = [
  {
    module: 'toast-store',
    description: 'Store, queue, timers, events',
    optional: false,
    gzipBudget: 14700,
  },
  {
    module: 'war-toaster',
    description: 'The <war-toaster> element',
    optional: false,
    gzipBudget: 21200,
  },
  {
    module: 'war-toast',
    description: 'Single-toast element',
    optional: false,
    gzipBudget: 900,
  },
  {
    module: 'toast-announce',
    description: 'Live-region queue',
    optional: false,
    gzipBudget: 1700,
  },
  {
    module: 'toast-history',
    description: 'Notification history',
    optional: false,
    gzipBudget: 4000,
  },
  {
    module: 'toast-i18n',
    description: 'Locale helpers',
    optional: false,
    gzipBudget: 1300,
  },
  {
    module: 'toast-security',
    description: 'Sanitizer and URL checks',
    optional: false,
    gzipBudget: 1500,
  },
  {
    module: 'toast-warnings',
    description: 'Development warnings',
    optional: false,
    gzipBudget: 1400,
  },
  {
    module: 'toast-deprecations',
    description: 'Compat mapping and codemod',
    optional: false,
    gzipBudget: 1400,
  },
  {
    module: 'toast-theme',
    description: 'Theme resolution',
    optional: false,
    gzipBudget: 1700,
  },
  {
    module: 'toast-transitions',
    description: 'Custom transitions',
    optional: true,
    gzipBudget: 1000,
  },
  {
    module: 'toast-responsive',
    description: 'Breakpoint layout',
    optional: true,
    gzipBudget: 600,
  },
  {
    module: 'toast-focus',
    description: 'Focus-not-obscured maths',
    optional: true,
    gzipBudget: 500,
  },
  {
    module: 'war-toast-center',
    description: 'Notification centre element',
    optional: true,
    gzipBudget: 4800,
  },
  {
    module: 'toast-native',
    description: 'Native notification bridge',
    optional: true,
    gzipBudget: 1000,
  },
  {
    module: 'toast-testing',
    description: 'Virtual clock helpers',
    optional: true,
    gzipBudget: 1100,
  },
  {
    module: 'toast-matchers',
    description: 'Test matchers',
    optional: true,
    gzipBudget: 900,
  },
  {
    module: 'toast-axe',
    description: 'Axe scenarios',
    optional: true,
    gzipBudget: 900,
  },
  {
    module: 'toast-fixtures',
    description: 'Visual fixtures',
    optional: true,
    gzipBudget: 1000,
  },
  {
    module: 'toast-devtools',
    description: 'Dev overlay and playground',
    optional: true,
    gzipBudget: 1500,
  },
  {
    module: 'toast-governance',
    description: 'Governance and threat model data',
    optional: true,
    gzipBudget: 1900,
  },
  {
    module: 'toast-at-matrix',
    description: 'Assistive-technology matrix',
    optional: true,
    gzipBudget: 1000,
  },
  {
    module: 'toast-test-adapters',
    description: 'Runner adapters',
    optional: true,
    gzipBudget: 1200,
  },
  {
    module: 'toast-scheduler',
    description: 'Priority scheduling and yielding',
    optional: true,
    gzipBudget: 700,
  },
  {
    module: 'toast-pool',
    description: 'Element pool',
    optional: true,
    gzipBudget: 500,
  },
  {
    module: 'toast-lazy',
    description: 'Lazy region mounting',
    optional: true,
    gzipBudget: 800,
  },
  {
    module: 'toast-ssr',
    description: 'Server HTML and hydration',
    optional: true,
    gzipBudget: 1000,
  },
  {
    module: 'toast-perf',
    description: 'Performance overlay',
    optional: true,
    gzipBudget: 1200,
  },
  {
    module: 'toast-benchmark',
    description: 'Benchmark runner',
    optional: true,
    gzipBudget: 1500,
  },
  {
    module: 'toast-scope',
    description: 'Nested toaster scopes',
    optional: true,
    gzipBudget: 700,
  },
  {
    module: 'toast-flash',
    description: 'Server flash toasts',
    optional: true,
    gzipBudget: 1200,
  },
  {
    module: 'toast-router',
    description: 'Router bridge and adapters',
    optional: true,
    gzipBudget: 900,
  },
  {
    module: 'toast-worker-bridge',
    description: 'Service worker bridge',
    optional: true,
    gzipBudget: 900,
  },
  {
    module: 'toast-host',
    description: 'Micro-frontend host negotiation',
    optional: true,
    gzipBudget: 900,
  },
  {
    module: 'toast-frame',
    description: 'Iframe bridge',
    optional: true,
    gzipBudget: 900,
  },
  {
    module: 'toast-adapters-neutral',
    description: 'Svelte and signal adapters',
    optional: true,
    gzipBudget: 500,
  },
  {
    module: 'toast-conformance',
    description: 'Adapter conformance suite',
    optional: true,
    gzipBudget: 1400,
  },
];

/** Bytes a configuration costs: core plus the chosen optional modules. */
export function toastSizeFor(optionalModules: readonly string[]): {
  core: number;
  optional: number;
  total: number;
} {
  const core = toastSizeBudget
    .filter((entry) => !entry.optional)
    .reduce((sum, entry) => sum + entry.gzipBudget, 0);
  const optional = toastSizeBudget
    .filter((entry) => entry.optional && optionalModules.includes(entry.module))
    .reduce((sum, entry) => sum + entry.gzipBudget, 0);
  return { core, optional, total: core + optional };
}
