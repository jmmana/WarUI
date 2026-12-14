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
  {
    name: '--war-tg-surface',
    tier: 'global',
    default: 'Canvas',
    description: 'Background of the grid and its sticky regions',
  },
  {
    name: '--war-tg-text',
    tier: 'global',
    default: 'CanvasText',
    description: 'Primary text colour',
  },
  {
    name: '--war-tg-muted',
    tier: 'global',
    default: 'GrayText',
    description: 'Secondary text, icons and disabled content',
  },
  {
    name: '--war-tg-border',
    tier: 'global',
    default: 'ButtonBorder',
    description: 'Borders and separators',
  },
  {
    name: '--war-tg-accent',
    tier: 'global',
    default: 'Highlight',
    description: 'Accent for selection, focus and drop targets',
  },
  {
    name: '--war-tg-danger',
    tier: 'global',
    default: 'LinkText',
    description: 'Error and invalid states',
  },
  {
    name: '--war-tg-font-family',
    tier: 'global',
    default: 'inherit',
    description: 'Font family of the grid',
  },
  {
    name: '--war-tg-font-size',
    tier: 'global',
    default: '0.9rem',
    description: 'Base font size',
  },
  {
    name: '--war-tg-radius',
    tier: 'global',
    default: '0',
    description: 'Corner radius of the grid frame',
  },
  {
    name: '--war-tg-row-hover',
    tier: 'semantic',
    default: 'transparent',
    description: 'Background of the row under the pointer',
  },
  {
    name: '--war-tg-row-selected',
    tier: 'semantic',
    default: 'color-mix(in srgb, var(--war-tg-accent) 14%, transparent)',
    description: 'Background of selected rows',
  },
  {
    name: '--war-tg-row-stripe',
    tier: 'semantic',
    default: 'transparent',
    description: 'Background of alternate rows',
  },
  {
    name: '--war-tg-focus',
    tier: 'semantic',
    default: 'var(--war-tg-accent)',
    description: 'Focus ring colour',
  },
  {
    name: '--war-tg-guide',
    tier: 'semantic',
    default: 'var(--war-tg-border)',
    description: 'Tree guide line colour',
  },
  {
    name: '--war-tg-row-height',
    tier: 'component',
    default: '2rem',
    description: 'Minimum row height; drives virtualization',
  },
  {
    name: '--war-tg-cell-padding',
    tier: 'component',
    default: '0.5rem',
    description: 'Inline padding of cells',
  },
  {
    name: '--war-tg-indent',
    tier: 'component',
    default: '1rem',
    description: 'Indent per tree level',
  },
  {
    name: '--war-tg-toggle-size',
    tier: 'component',
    default: '1.5rem',
    description: 'Hit area of the expand toggle (24px minimum)',
  },
  {
    name: '--war-tg-height',
    tier: 'component',
    default: '24rem',
    description: 'Maximum height of the scroll area',
  },
];

const TOKEN_NAME = /^--war-tg-[a-z0-9-]+$/;

/** Accepts `accent` or `--war-tg-accent` and returns the custom property name. */
export function treeTokenName(name: string): string | undefined {
  const full = name.startsWith('--') ? name : `--war-tg-${name}`;
  return TOKEN_NAME.test(full) ? full : undefined;
}

/** True when an SVG paints only with currentColor, none or paint servers. */
export function treeIconUsesCurrentColor(svg: string): boolean {
  const paint =
    /\b(?:fill|stroke|stop-color|color)\s*[=:]\s*["']?\s*([^"';\s>]+)/gi;
  for (const m of svg.matchAll(paint)) {
    const v = m[1]!.toLowerCase();
    if (
      !/^(currentcolor|none|inherit|transparent|url\(.*)$/.test(v) &&
      !v.startsWith('var(')
    )
      return false;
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

// ----------------------------------------------------------- theme builder

/** Serializes tokens as one CSS rule of custom properties. */
export function treeThemeExportCss(
  tokens: Record<string, string>,
  selector = ':root',
): string {
  const lines = Object.entries(tokens)
    .map(([k, v]) => [treeTokenName(k), v] as const)
    .filter((e): e is readonly [string, string] => !!e[0])
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `  ${k}: ${v};`);
  return `${selector} {\n${lines.join('\n')}\n}\n`;
}

export interface TreeThemeImport {
  tokens: Record<string, string>;
  /** Properties that are not `--war-tg-*` tokens: kept and flagged. */
  unknown: Record<string, string>;
  error?: string;
}

/** Reads custom properties from one CSS rule. A malformed file changes nothing. */
export function treeThemeImportCss(css: string): TreeThemeImport {
  const out: TreeThemeImport = { tokens: {}, unknown: {} };
  const rule = /^[^{}]+\{([^{}]*)\}\s*$/.exec(css.trim());
  if (!rule) return { ...out, error: 'invalidThemeCss' };
  for (const decl of rule[1]!.split(';')) {
    const d = decl.trim();
    if (!d) continue;
    const m = /^(--[\w-]+)\s*:\s*(.+)$/.exec(d);
    if (!m) return { tokens: {}, unknown: {}, error: 'invalidThemeCss' };
    if (treeTokenName(m[1]!)) out.tokens[m[1]!] = m[2]!.trim();
    else out.unknown[m[1]!] = m[2]!.trim();
  }
  return out;
}

/** Parses #rgb, #rrggbb and rgb() colours; anything else is undefined. */
export function treeParseColor(
  value: string,
): [number, number, number] | undefined {
  const v = value.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(v);
  if (hex) {
    const h =
      hex[1]!.length === 3 ? [...hex[1]!].map((c) => c + c).join('') : hex[1]!;
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [
      number,
      number,
      number,
    ];
  }
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(v);
  return rgb ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] : undefined;
}

export interface TreeContrastEntry {
  pair: string;
  ratio: number | undefined;
  required: number;
  pass: boolean | undefined;
}

/** Checks the text, icon, focus and selection pairs of a token set against AA. */
export function treeThemeContrastReport(
  tokens: Record<string, string>,
  ratio: (a: [number, number, number], b: [number, number, number]) => number,
): TreeContrastEntry[] {
  const get = (n: string) => {
    const v = tokens[`--war-tg-${n}`] ?? tokens[n];
    return v === undefined ? undefined : treeParseColor(v);
  };
  const pairs: [string, string, string, number][] = [
    ['text on surface', 'text', 'surface', 4.5],
    ['muted text on surface', 'muted', 'surface', 4.5],
    ['icons (muted) on surface', 'muted', 'surface', 3],
    ['focus ring on surface', 'focus', 'surface', 3],
    ['accent on surface', 'accent', 'surface', 3],
  ];
  return pairs.map(([pair, fg, bg, required]) => {
    const a = get(fg) ?? (fg === 'focus' ? get('accent') : undefined);
    const b = get(bg);
    const r = a && b ? ratio(a, b) : undefined;
    return {
      pair,
      ratio: r,
      required,
      pass: r === undefined ? undefined : r >= required,
    };
  });
}
