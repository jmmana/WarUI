import type { DiagramConnector } from '@warlockcode/warui-core/diagram/model';
import { erTableTokens } from '@warlockcode/warui-themes';

/** The palette tables are coloured from when the app gives them no colour. */
export const TABLE_PALETTE = erTableTokens.headers;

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

/** Red, green and blue of a hex colour or of the `rgb()` text a browser computes. */
function parseColorChannels(color: string): number[] | undefined {
  const computed = /^rgba?\((\d+)[, ]+(\d+)[, ]+(\d+)/.exec(color);
  if (computed) return computed.slice(1).map(Number);
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(color)?.[1];
  if (!hex) return undefined;
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
  return [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16));
}

/** The readable ink for any CSS colour, asking the browser to resolve names and functions. */
export function resolveTextColor(element: Element & ElementCSSInlineStyle, color: string): string | undefined {
  const known = getTextColor(color);
  if (known) return known;
  const before = element.style.color;
  element.style.color = color;
  const computed = element.ownerDocument.defaultView?.getComputedStyle(element).color ?? '';
  element.style.color = before;
  return getTextColor(computed);
}

/** Black or white, whichever reads better on a `#rgb`, `#rrggbb` or computed `rgb()` colour. */
export function getTextColor(color: string): string | undefined {
  const channels = parseColorChannels(color);
  if (!channels) return undefined;
  const [r, g, b] = channels.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  return (luminance + 0.05) / 0.05 >= 1.05 / (luminance + 0.05) ? erTableTokens.ink.dark : erTableTokens.ink.light;
}
