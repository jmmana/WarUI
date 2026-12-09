import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

function graph(n: number) {
  const nodes = Array.from({ length: n }, (_, i) => ({ id: `n${i}`, text: `Step ${i + 1}`, x: 0, y: 0 }));
  const edges = nodes.slice(1).map((node, i) => ({ from: `n${Math.floor(i / 2)}`, to: node.id }));
  if (n > 8) edges.push({ from: `n${n - 1}`, to: 'n3' }, { from: 'n6', to: `n${n - 2}` });
  return { nodes, edges };
}

export default createDiagramFeatureExample({
  featureId: 'DIAG-A06-F02',
  title: 'Hierarchical layout with orientation',
  description: 'Layered layout of a directed graph; orientation TB, BT, LR or RL, rank assignment and alignment.',
  expectedBehavior:
    'Edges point in the chosen direction (cycles excepted). Changing orientation keeps rank membership the same.',
  controls: [
    { name: 'orientation', label: 'orientation', type: 'select', default: 'LR', options: [{ value: 'TB', label: 'TB' }, { value: 'BT', label: 'BT' }, { value: 'LR', label: 'LR' }, { value: 'RL', label: 'RL' }] },
    { name: 'rankAssignment', label: 'rankAssignment', type: 'select', default: 'longestPath', options: [{ value: 'longestPath', label: 'longestPath' }, { value: 'networkSimplex', label: 'networkSimplex' }, { value: 'tightTree', label: 'tightTree' }] },
    { name: 'alignment', label: 'alignment', type: 'select', default: 'center', options: [{ value: 'start', label: 'start' }, { value: 'center', label: 'center' }, { value: 'end', label: 'end' }] },
  ],
  setup(element, values) {
    element.layout = {
      type: 'hierarchical',
      orientation: String(values.orientation),
      rankAssignment: String(values.rankAssignment),
      alignment: String(values.alignment),
      autoRun: true,
    };
    const { nodes, edges } = graph(20);
    element.setData(nodes, edges);
  },
});
