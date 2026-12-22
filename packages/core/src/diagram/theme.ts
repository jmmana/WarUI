export type DiagramThemeName = 'auto' | 'light' | 'dark';

export type DiagramTokenCategory =
  | 'color'
  | 'stroke'
  | 'shape'
  | 'typography'
  | 'spacing'
  | 'motion';

export interface DiagramToken {
  /** Name without the `--war-diagram-` prefix. */
  name: string;
  category: DiagramTokenCategory;
  /** CSS value the token has unless the host overrides it. */
  default: string;
  /** What paints with it. */
  consumers: string;
}

const c = (
  name: string,
  from: string,
  consumers: string,
  fallback?: string,
): DiagramToken => ({
  name,
  category: 'color',
  default: fallback ? `var(--war-color-${from}, ${fallback})` : `var(--war-color-${from})`,
  consumers,
});

/**
 * Every custom property the renderer paints with. The defaults point at the
 * shared `--war-color-*` tokens, so the Tailwind 4 / shadcn bridge documented
 * in packages/react/README.md themes the diagram without extra work.
 */
export const DIAGRAM_TOKENS: readonly DiagramToken[] = [
  c('color-surface', 'surface', 'canvas, panels, toolbar, node halos'),
  c('color-on-surface', 'on-surface', 'text, editor fields, ER rows'),
  c('color-on-surface-subtle', 'on-surface-subtle', 'default connector colour', 'var(--war-color-border)'),
  c('color-primary', 'primary', 'ER header, relationships, accents'),
  c('color-on-primary', 'on-primary', 'text on accent fills'),
  c('color-primary-container', 'primary-container', 'node fill, minimap nodes, ER badges'),
  c('color-on-primary-container', 'on-primary-container', 'text on container fills'),
  c('color-border', 'border', 'controls, editors, grid frame'),
  c('color-border-subtle', 'border-subtle', 'grid lines, dividers'),
  c('color-focus-ring', 'focus-ring', 'focus and selection outlines, minimap viewport'),
  c('color-danger', 'danger', 'invalid connection preview'),
  c('color-success', 'success', 'connect effect'),
  { name: 'node-bg', category: 'color', default: 'var(--war-diagram-node-fill, var(--war-diagram-color-primary-container))', consumers: 'nodes without a fill of their own' },
  { name: 'node-fill', category: 'color', default: 'var(--war-diagram-color-primary-container)', consumers: 'alias of node-bg kept for older stylesheets' },
  { name: 'node-stroke', category: 'stroke', default: 'var(--war-diagram-color-primary)', consumers: 'node outlines' },
  { name: 'node-label', category: 'color', default: 'var(--war-diagram-color-on-surface)', consumers: 'node labels' },
  { name: 'selection', category: 'color', default: 'var(--war-diagram-color-focus-ring)', consumers: 'selected nodes and connectors' },
  { name: 'highlight', category: 'color', default: 'var(--war-diagram-color-focus-ring)', consumers: 'highlighted nodes' },
  { name: 'connector', category: 'color', default: 'var(--war-diagram-color-on-surface-subtle)', consumers: 'connectors' },
  { name: 'connector-hover', category: 'color', default: 'var(--war-diagram-color-primary)', consumers: 'connector under the pointer' },
  { name: 'find', category: 'color', default: 'var(--war-diagram-color-primary)', consumers: 'search matches' },
  { name: 'find-active', category: 'color', default: 'var(--war-diagram-color-focus-ring)', consumers: 'active search match' },
  { name: 'node-stroke-width', category: 'stroke', default: '2px', consumers: 'node outlines' },
  { name: 'tooltip-bg', category: 'color', default: 'var(--war-color-inverse-surface, #1f2937)', consumers: 'tooltips' },
  { name: 'tooltip-text', category: 'color', default: 'var(--war-color-inverse-on-surface, #f9fafb)', consumers: 'tooltips' },
  { name: 'tooltip-max-width', category: 'spacing', default: '20rem', consumers: 'tooltips' },
  { name: 'badge-bg', category: 'color', default: 'var(--war-color-surface-variant, color-mix(in srgb, var(--war-diagram-color-on-surface) 12%, var(--war-diagram-color-surface)))', consumers: 'read-only badge' },
  { name: 'badge-text', category: 'color', default: 'var(--war-diagram-color-on-surface)', consumers: 'read-only badge' },
  { name: 'find-dim', category: 'shape', default: '0.25', consumers: 'non-matching elements while searching' },
  { name: 'radius-small', category: 'shape', default: 'var(--war-radius-small, 4px)', consumers: 'controls, editors' },
  { name: 'radius-medium', category: 'shape', default: 'var(--war-radius-medium, 8px)', consumers: 'diagram frame' },
  { name: 'font-family', category: 'typography', default: 'var(--war-font-family, system-ui, sans-serif)', consumers: 'all text' },
  { name: 'motion-duration', category: 'motion', default: '250ms', consumers: 'viewport and theme transitions' },
  { name: 'motion-easing', category: 'motion', default: 'ease-out', consumers: 'viewport and theme transitions' },
];

/** Resolves a theme name; unknown names fall back to `light`. */
export function normalizeDiagramTheme(name: unknown): {
  theme: DiagramThemeName;
  known: boolean;
} {
  if (name === 'light' || name === 'dark' || name === 'auto')
    return { theme: name, known: true };
  return { theme: 'light', known: false };
}

function channel(v: number): number {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

/** WCAG contrast ratio of two `#rrggbb` colours. */
export function diagramContrastRatio(a: string, b: string): number {
  const lum = (hex: string) => {
    const n = parseInt(hex.replace('#', ''), 16);
    return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}
