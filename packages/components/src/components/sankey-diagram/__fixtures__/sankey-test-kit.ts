import { WarSankeyDiagram } from '../war-sankey-diagram.js';

export const sankeyNodes = [
  { id: 'A', group: 'Src' },
  { id: 'B', group: 'Mid' },
  { id: 'C', group: 'Mid' },
  { id: 'D', group: 'End' },
];
export const sankeyLinks = [
  { source: 'A', target: 'B', value: 6 },
  { source: 'A', target: 'C', value: 4 },
  { source: 'B', target: 'C', value: 2 },
  { source: 'B', target: 'D', value: 6 },
  { source: 'C', target: 'D', value: 6 },
];

/** Mounts a sankey diagram with the sample flows and waits for its first render. */
export async function mountSankey(props: Partial<WarSankeyDiagram> = {}) {
  const el = new WarSankeyDiagram();
  Object.assign(
    el,
    { data: sankeyLinks, nodes: sankeyNodes, noAnimation: true },
    props,
  );
  document.body.append(el);
  await el.updateComplete;
  return el;
}
