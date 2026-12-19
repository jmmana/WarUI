export type WarSliderFeatureKey =
  | 'core'
  | 'model'
  | 'i18n'
  | 'theme'
  | 'integrations'
  | 'testing';


export interface WarSliderFeatureModuleInfo {
  readonly key: WarSliderFeatureKey;
  readonly entrypoint: string;
  readonly sideEffects: boolean;
  readonly approxBytes: number;
  readonly description: string;
}


/** Per-feature entrypoint metadata supporting tree-shaking and CDN/bundler splitting. */
export const SLIDER_FEATURE_MODULES: readonly WarSliderFeatureModuleInfo[] = [
  {
    key: 'core',
    entrypoint: '@warlockcode/warui/components/slider/war-slider',
    sideEffects: true,
    approxBytes: 18400,
    description: 'Core <war-slider> custom element and shadow DOM template.',
  },
  {
    key: 'model',
    entrypoint: '@warlockcode/warui/components/slider/slider-model',
    sideEffects: false,
    approxBytes: 6200,
    description: 'Value parsing, scaling, bounds, SSR markup, and data adapters.',
  },
  {
    key: 'i18n',
    entrypoint: '@warlockcode/warui/components/slider/slider-i18n',
    sideEffects: false,
    approxBytes: 3800,
    description: 'ICU formatting, unit conversion, collation, and locale loaders.',
  },
  {
    key: 'theme',
    entrypoint: '@warlockcode/warui/components/slider/slider-theme',
    sideEffects: false,
    approxBytes: 4100,
    description: 'Design tokens, contrast checks, and scoped theme provider.',
  },
  {
    key: 'integrations',
    entrypoint: '@warlockcode/warui/components/slider/slider-integrations',
    sideEffects: false,
    approxBytes: 2400,
    description: 'Form library bindings, store sync, and lazy loader.',
  },
  {
    key: 'testing',
    entrypoint: '@warlockcode/warui/components/slider/slider-testing',
    sideEffects: false,
    approxBytes: 2600,
    description: 'Framework-agnostic and accessible DOM test utilities.',
  },
] as const;


/** Estimates tree-shaken bundle footprint for the selected slider feature modules. */
export function estimateSliderBundleSize(
  features: readonly WarSliderFeatureKey[],
): {
  totalBytes: number;
  modules: readonly WarSliderFeatureModuleInfo[];
  treeShakenPercent: number;
} {
  const wanted = new Set<WarSliderFeatureKey>(['core', ...features]);
  const modules = SLIDER_FEATURE_MODULES.filter((m) => wanted.has(m.key));
  const fullTotal = SLIDER_FEATURE_MODULES.reduce(
    (sum, m) => sum + m.approxBytes,
    0,
  );
  const totalBytes = modules.reduce((sum, m) => sum + m.approxBytes, 0);
  const treeShakenPercent =
    fullTotal > 0 ? Math.round(((fullTotal - totalBytes) / fullTotal) * 100) : 0;
  return { totalBytes, modules, treeShakenPercent };
}
