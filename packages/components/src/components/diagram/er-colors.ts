import type { DiagramConnector } from '@warlockcode/warui-core/diagram/model';

/** Table header colours; white text on each has a contrast of at least 4.5. */
export const TABLE_PALETTE = [
  '#1d4ed8', '#b91c1c', '#047857', '#6d28d9', '#a16207',
  '#be185d', '#0e7490', '#4d7c0f', '#c2410c', '#475569',
] as const;

/** The tables each table is connected to, ignoring self-references. */
function getNeighbours(connectors: readonly DiagramConnector[]): Map<string, Set<string>> {
  const result = new Map<string, Set<string>>();
  for (const { source, target } of connectors) {
    if (source.nodeId === target.nodeId) continue;
    for (const [a, b] of [[source.nodeId, target.nodeId], [target.nodeId, source.nodeId]] as const)
      result.set(a, (result.get(a) ?? new Set<string>()).add(b));
  }
  return result;
}

/**
 * Gives every table a colour: the host's `fixed` ones are kept, the rest get
 * the least used palette colour that no connected table has.
 */
export function resolveTableColors(
  ids: readonly string[],
  connectors: readonly DiagramConnector[],
  fixed: Readonly<Record<string, string>> = {},
): Map<string, string> {
  const neighbours = getNeighbours(connectors);
  const colors = new Map<string, string>();
  const used = new Map<string, number>(TABLE_PALETTE.map((c) => [c, 0]));
  for (const id of ids) if (fixed[id]) colors.set(id, fixed[id]);
  const pending = ids
    .filter((id) => !colors.has(id))
    .sort((a, b) => (neighbours.get(b)?.size ?? 0) - (neighbours.get(a)?.size ?? 0));
  for (const id of pending) {
    const taken = new Set([...(neighbours.get(id) ?? [])].map((n) => colors.get(n)));
    const free = TABLE_PALETTE.filter((c) => !taken.has(c));
    const [color] = [...(free.length ? free : TABLE_PALETTE)].sort((a, b) => used.get(a)! - used.get(b)!);
    colors.set(id, color!);
    used.set(color!, used.get(color!)! + 1);
  }
  return colors;
}

/** Pairs of connected tables that share a colour. */
export function getColorConflicts(colors: ReadonlyMap<string, string>, connectors: readonly DiagramConnector[]): [string, string][] {
  const result: [string, string][] = [];
  for (const [id, others] of getNeighbours(connectors))
    for (const other of others)
      if (id < other && colors.get(id)?.toLowerCase() === colors.get(other)?.toLowerCase() && colors.has(id))
        result.push([id, other]);
  return result;
}

/** Black or white, whichever reads better on a `#rgb` or `#rrggbb` colour. */
export function getTextColor(color: string): string | undefined {
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(color)?.[1];
  if (!hex) return undefined;
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
  const [r, g, b] = [0, 2, 4].map((at) => {
    const value = parseInt(full.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  return (luminance + 0.05) / 0.05 >= 1.05 / (luminance + 0.05) ? '#000000' : '#ffffff';
}
