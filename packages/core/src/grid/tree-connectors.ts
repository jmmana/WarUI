export type TreeConnectorStyle = 'none' | 'solid' | 'dotted' | 'rounded';

export interface ConnectorContext {
  readonly level: number;
  readonly isLast: boolean;
  /** For each ancestor level: true when that ancestor has later siblings, so its trunk continues. */
  readonly ancestorContinues: readonly boolean[];
}

export interface ConnectorSegment {
  readonly kind: 'trunk' | 'branch' | 'corner' | 'blank';
}

export interface TreeConnectorIcons {
  readonly expanded: string;
  readonly collapsed: string;
  readonly leaf: string;
}

/** Cells to draw left of the row content, one per level. Mirrors in RTL through `rtl`. */
export function connectorSegments(ctx: ConnectorContext): ConnectorSegment[] {
  const out: ConnectorSegment[] = [];
  for (let i = 0; i < ctx.level - 1; i++)
    out.push({ kind: ctx.ancestorContinues[i] ? 'trunk' : 'blank' });
  if (ctx.level > 0) out.push({ kind: ctx.isLast ? 'corner' : 'branch' });
  return out;
}

export interface TreeConnectorOptions {
  readonly treeConnectors?:
    TreeConnectorStyle | ((ctx: ConnectorContext) => string);
  readonly treeIndent?: number;
  readonly treeIcons?: Partial<TreeConnectorIcons>;
  readonly rtl?: boolean;
}

const DEFAULT_ICONS: TreeConnectorIcons = {
  expanded: '-',
  collapsed: '+',
  leaf: '',
};

export function renderConnectors(
  ctx: ConnectorContext,
  options: TreeConnectorOptions = {},
): { text: string; indent: number; className: string } {
  const mode = options.treeConnectors ?? 'none';
  const indent = (options.treeIndent ?? 16) * ctx.level;
  if (typeof mode === 'function')
    return { text: mode(ctx), indent, className: 'custom' };
  if (mode === 'none') return { text: '', indent, className: 'none' };
  const glyph = {
    trunk: '|',
    branch: options.rtl ? '-|' : '|-',
    corner:
      mode === 'rounded'
        ? options.rtl
          ? '-)'
          : '(-'
        : options.rtl
          ? '-|'
          : '|_',
    blank: ' ',
  };
  return {
    text: connectorSegments(ctx)
      .map((s) => glyph[s.kind])
      .join(' '),
    indent,
    className: mode,
  };
}

export function treeIcon(
  state: 'expanded' | 'collapsed' | 'leaf',
  icons?: Partial<TreeConnectorIcons>,
): string {
  return icons?.[state] ?? DEFAULT_ICONS[state];
}

/** Context for every row of a flat depth-first list. */
export function connectorContexts(
  depths: readonly number[],
): ConnectorContext[] {
  return depths.map((level, i) => {
    let isLast = true;
    for (let j = i + 1; j < depths.length; j++) {
      if (depths[j]! < level) break;
      if (depths[j] === level) {
        isLast = false;
        break;
      }
    }
    const ancestorContinues: boolean[] = [];
    for (let l = 1; l < level; l++) {
      let k = i;
      while (k >= 0 && depths[k]! > l) k--;
      let continues = false;
      for (let j = i + 1; j < depths.length; j++) {
        if (depths[j]! < l) break;
        if (depths[j] === l) {
          continues = true;
          break;
        }
      }
      ancestorContinues.push(continues);
    }
    return { level, isLast, ancestorContinues };
  });
}
