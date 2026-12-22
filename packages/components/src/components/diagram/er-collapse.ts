import { ER_HEADER_HEIGHT, ER_ROW_HEIGHT, erColumnPorts, erColumnsOf, erTableHeight, type ErColumn } from '@warlockcode/warui-core/diagram/er';
import type { DiagramNode } from '@warlockcode/warui-core/diagram/model';

/** True when a table has more columns than the limit. */
export const isCollapsible = (node: DiagramNode, limit: number): boolean => limit > 0 && erColumnsOf(node).length > limit;

/** Primary keys, then foreign keys, then the rest, each in their own order. */
function getKeyFirstColumns(columns: readonly ErColumn[]): ErColumn[] {
  const rank = (c: ErColumn) => (c.pk ? 0 : c.fk ? 1 : 2);
  return [...columns].sort((a, b) => rank(a) - rank(b));
}

/** The columns a table draws: all of them, or the first `limit` while collapsed. */
export function getShownColumns(node: DiagramNode, limit: number): ErColumn[] {
  if (!isCollapsible(node, limit)) return erColumnsOf(node);
  const sorted = getKeyFirstColumns(erColumnsOf(node));
  return node.data?.expanded === true ? sorted : sorted.slice(0, limit);
}

/**
 * Height and ports of a table for the limit. Ports of hidden columns move to
 * the "show more" row, so their connectors stay attached.
 */
export function measureTable(node: DiagramNode, limit: number): Pick<DiagramNode, 'height' | 'ports'> {
  const all = erColumnsOf(node);
  if (!isCollapsible(node, limit)) return { height: erTableHeight(all.length), ports: erColumnPorts(all, node.width) };
  const shown = getShownColumns(node, limit);
  const hidden = all.filter((c) => !shown.includes(c));
  const more = ER_HEADER_HEIGHT + shown.length * ER_ROW_HEIGHT + ER_ROW_HEIGHT / 2;
  const ports = [
    ...erColumnPorts(shown, node.width),
    ...erColumnPorts(hidden, node.width).map((port) => ({ ...port, y: more })),
  ];
  return { height: erTableHeight(shown.length + 1), ports };
}

/**
 * Moves the nodes below a table by the change of its height, so expanding
 * does not cover them and collapsing closes the gap.
 */
export function computeShifts(table: DiagramNode, nodes: readonly DiagramNode[], height: number): { id: string; y: number }[] {
  const delta = height - table.height;
  return nodes
    .filter((n) => n.id !== table.id && n.y >= table.y + table.height && n.x < table.x + table.width && n.x + n.width > table.x)
    .map((n) => ({ id: n.id, y: n.y + delta }));
}
