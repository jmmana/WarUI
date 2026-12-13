export type WarGridIconMode = 'svg-sprite' | 'inline-svg' | 'font';

/** Resolves icon and font asset URLs and CSS variables from assets options. */
export function resolveGridAssets(
  options: { basePath?: string; iconMode?: WarGridIconMode } = {},
) {
  const base = (options.basePath ?? '/assets').replace(/\/+$/, '');
  const mode = options.iconMode ?? 'svg-sprite';
  return {
    mode,
    iconSource:
      mode === 'svg-sprite'
        ? `${base}/icons.svg`
        : mode === 'font'
          ? `${base}/fonts/wargrid-icons.woff2`
          : undefined,
    cssVariables:
      mode === 'font' ? { '--wg-icon-font-family': 'wargrid-icons' } : {},
    preload: mode === 'font' ? [`${base}/fonts/wargrid-icons.woff2`] : [],
  };
}
