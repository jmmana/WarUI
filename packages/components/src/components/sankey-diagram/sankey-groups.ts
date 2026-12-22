/** Collapsed node groups and merged parallel links of the sankey diagram. */
import { field } from '../chart-kit/chart-element.js';
import { str } from './sankey-text.js';
import type { WarSankeyDiagramLink, WarSankeyDiagramNode } from './sankey-types.js';
import type { WarSankeyDiagram } from './war-sankey-diagram.js';

/** Replaces every collapsed group by one node, then merges parallel links when asked. */
export function getGroupedLinks(diagram: WarSankeyDiagram, list: WarSankeyDiagramLink[], nodes: Map<string, WarSankeyDiagramNode>): WarSankeyDiagramLink[] {
  const links = getCollapsedLinks(diagram, list, nodes);
  return diagram.mergeParallel ? getMergedLinks(links) : links;
}

function getCollapsedLinks(diagram: WarSankeyDiagram, list: WarSankeyDiagramLink[], nodes: Map<string, WarSankeyDiagramNode>): WarSankeyDiagramLink[] {
  if (!diagram.collapsed.length) return list;
  const rep = (id: string): string => {
    const group = str(field(nodes.get(id) ?? {}, diagram.groupField));
    return group && diagram.collapsed.includes(group) ? `group:${group}` : id;
  };
  const links: WarSankeyDiagramLink[] = [];
  for (const l of list) {
    const source = rep(l.source);
    const target = rep(l.target);
    if (source !== target) links.push({ ...l, source, target });
  }
  for (const group of diagram.collapsed) {
    const key = `group:${group}`;
    if (links.some((l) => l.source === key || l.target === key))
      nodes.set(key, { id: key, name: group, group });
  }
  for (const id of [...nodes.keys()])
    if (id.indexOf('group:') !== 0 && rep(id) !== id) nodes.delete(id);
  return links;
}

function getMergedLinks(links: WarSankeyDiagramLink[]): WarSankeyDiagramLink[] {
  const merged = new Map<string, WarSankeyDiagramLink>();
  for (const l of links) {
    const key = `${l.source}\n${l.target}`;
    const have = merged.get(key);
    if (have) have.value += l.value;
    else merged.set(key, { ...l });
  }
  return [...merged.values()];
}
