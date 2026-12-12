/**
 * Design tokens, themes and density of war-tree-grid (A12): the token table,
 * the light, dark and high-contrast sets, and the helpers that apply them.
 */

export type TreeTokenTier = 'global' | 'semantic' | 'component';

export interface TreeToken {
  name: string;
  tier: TreeTokenTier;
  default: string;
  description: string;
}

/** Every themable property of the grid, as a documented `--war-tg-*` token. */
export const TREE_TOKENS: readonly TreeToken[] = [
  { name: '--war-tg-surface', tier: 'global', default: 'Canvas', description: 'Background of the grid and its sticky regions' },
  { name: '--war-tg-text', tier: 'global', default: 'CanvasText', description: 'Primary text colour' },
  { name: '--war-tg-muted', tier: 'global', default: 'GrayText', description: 'Secondary text, icons and disabled content' },
  { name: '--war-tg-border', tier: 'global', default: 'ButtonBorder', description: 'Borders and separators' },
  { name: '--war-tg-accent', tier: 'global', default: 'Highlight', description: 'Accent for selection, focus and drop targets' },
  { name: '--war-tg-danger', tier: 'global', default: 'LinkText', description: 'Error and invalid states' },
  { name: '--war-tg-font-family', tier: 'global', default: 'inherit', description: 'Font family of the grid' },
  { name: '--war-tg-font-size', tier: 'global', default: '0.9rem', description: 'Base font size' },
  { name: '--war-tg-radius', tier: 'global', default: '0', description: 'Corner radius of the grid frame' },
  { name: '--war-tg-row-hover', tier: 'semantic', default: 'transparent', description: 'Background of the row under the pointer' },
  { name: '--war-tg-row-selected', tier: 'semantic', default: 'color-mix(in srgb, var(--war-tg-accent) 14%, transparent)', description: 'Background of selected rows' },
  { name: '--war-tg-row-stripe', tier: 'semantic', default: 'transparent', description: 'Background of alternate rows' },
  { name: '--war-tg-focus', tier: 'semantic', default: 'var(--war-tg-accent)', description: 'Focus ring colour' },
  { name: '--war-tg-guide', tier: 'semantic', default: 'var(--war-tg-border)', description: 'Tree guide line colour' },
  { name: '--war-tg-row-height', tier: 'component', default: '2rem', description: 'Minimum row height; drives virtualization' },
  { name: '--war-tg-cell-padding', tier: 'component', default: '0.5rem', description: 'Inline padding of cells' },
  { name: '--war-tg-indent', tier: 'component', default: '1rem', description: 'Indent per tree level' },
  { name: '--war-tg-toggle-size', tier: 'component', default: '1.5rem', description: 'Hit area of the expand toggle (24px minimum)' },
  { name: '--war-tg-height', tier: 'component', default: '24rem', description: 'Maximum height of the scroll area' },
];

const TOKEN_NAME = /^--war-tg-[a-z0-9-]+$/;

/** Accepts `accent` or `--war-tg-accent` and returns the custom property name. */
export function treeTokenName(name: string): string | undefined {
  const full = name.startsWith('--') ? name : `--war-tg-${name}`;
  return TOKEN_NAME.test(full) ? full : undefined;
}

/** True when an SVG paints only with currentColor, none or paint servers. */
export function treeIconUsesCurrentColor(svg: string): boolean {
  const paint = /\b(?:fill|stroke|stop-color|color)\s*[=:]\s*["']?\s*([^"';\s>]+)/gi;
  for (const m of svg.matchAll(paint)) {
    const v = m[1]!.toLowerCase();
    if (!/^(currentcolor|none|inherit|transparent|url\(.*)$/.test(v) && !v.startsWith('var(')) return false;
  }
  return true;
}

const STRUCTURAL =
  /^(--_|display$|position$|inset|overflow|flex|grid|inline-size$|block-size$|min-|max-|padding-inline|box-sizing$|align-|justify-|place-|z-index$|white-space$|text-overflow$|contain|content-visibility$|visibility$|direction$|unicode-bidi$|clip|aspect-ratio$|gap$|row-gap$|column-gap$|order$|writing-mode$|pointer-events$|user-select$|touch-action$|scroll-)/;

/**
 * Keeps only the layout declarations of a stylesheet: what scrolling, pinning,
 * virtualization and indentation need. Colours, borders, fonts and motion go.
 */
export function treeStructuralCss(text: string): string {
  const out: string[] = [];
  let i = 0;
  while (i < text.length) {
    const open = text.indexOf('{', i);
    if (open < 0) break;
    const head = text.slice(i, open).trim();
    let depth = 1;
    let j = open + 1;
    while (j < text.length && depth) {
      if (text[j] === '{') depth++;
      else if (text[j] === '}') depth--;
      j++;
    }
    const body = text.slice(open + 1, j - 1);
    i = j;
    if (head.startsWith('@media') || head.startsWith('@supports')) {
      const inner = treeStructuralCss(body);
      if (inner) out.push(`${head} {\n${inner}\n}`);
    } else if (head.startsWith('@')) {
      continue;
    } else {
      const kept = body
        .split(';')
        .map((d) => d.trim())
        .filter((d) => d && STRUCTURAL.test(d.split(':')[0]!.trim()));
      if (kept.length) out.push(`${head} { ${kept.join('; ')}; }`);
    }
  }
  return out.join('\n');
}
