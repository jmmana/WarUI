/**
 * Docs layout v2 switch and layout constants (epic #3169, A10-F01 and A01-F01).
 * Everything the owner may want to change lives here; CSS reads it through custom properties set on <html>.
 */
export const LAYOUT = {
  /** Maximum width of the shell. 'none' = full-bleed like ui-grid (owner decision 2026-12-07); set e.g. '120rem' to cap it again. */
  maxWidth: 'none',
  /** Fluid side gutter. */
  gutter: 'clamp(12px, 1.5vw, 24px)',
  navWidth: '18rem',
  railWidth: '13rem',
  /** Gap between main and rail. */
  columnGap: '1.5rem',
  /** The right rail (On this page, Scenario) is shown beside the content from this viewport width up. */
  railMinWidth: '1600px',
  headerHeight: '56px',
  /** Canonical origin used in <link rel="canonical"> on v2 pages. */
  canonicalOrigin: 'https://warui.warlockcode.com',
} as const;

/** Components whose feature pages use layout v2: 'all' (phase 2, 2026-12-07) or a list of component folders. */
export const LAYOUT_V2_COMPONENTS: readonly string[] | 'all' = 'all';

/**
 * Build-time switch. `DOCS_LAYOUT=v1` is the escape hatch that forces the old layout everywhere; otherwise
 * {@link LAYOUT_V2_COMPONENTS} decides (now all components).
 */
export function usesLayoutV2(component: string | undefined): boolean {
  const mode = process.env.DOCS_LAYOUT;
  if (mode === 'v1') return false;
  if (mode === 'v2' || mode === 'all') return true;
  if (LAYOUT_V2_COMPONENTS === 'all') return true;
  return component !== undefined && LAYOUT_V2_COMPONENTS.includes(component);
}

/** Inline style for <html>: the CSS custom properties that carry the constants above. */
export const layoutStyle = `--v2-max:${LAYOUT.maxWidth};--v2-gutter:${LAYOUT.gutter};--v2-nav:${LAYOUT.navWidth};--v2-rail:${LAYOUT.railWidth};--v2-header:${LAYOUT.headerHeight};--v2-gap:${LAYOUT.columnGap}`;

/** Docs versions offered in the left panel. `origin` is where that build is hosted (Cloudflare Pages). */
export const VERSIONS = [
  {
    id: 'stable',
    label: 'Stable',
    branch: 'main',
    origin: LAYOUT.canonicalOrigin,
  },
  {
    id: 'next',
    label: 'Next',
    branch: 'develop',
    origin: 'https://develop.warui-docs.pages.dev',
  },
] as const;

/** Components whose demos need the whole stage width; every other component's demo is centered at its natural size. */
export const FULL_WIDTH_DEMOS: readonly string[] = [
  'grid',
  'kanban',
  'dashboard',
  'dock',
  'calendar',
  'data-pager',
  'fixture',
  'foundation',
];
