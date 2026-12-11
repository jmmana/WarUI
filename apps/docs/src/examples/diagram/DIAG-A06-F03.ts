import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

function graph() {
  const nodes = Array.from({ length: 12 }, (_, i) => ({
    id: `n${i}`,
    text: i === 0 ? 'Root' : `Node ${i}`,
    x: 0,
    y: 0,
  }));
  const edges = nodes
    .slice(1)
    .map((n, i) => ({ from: `n${Math.floor(i / 2)}`, to: n.id }));
  return { nodes, edges };
}

export default createDiagramFeatureExample({
  featureId: 'DIAG-A06-F03',
  title: 'Unified spacing options',
  description:
    'One spacing value, with nodeSpacing and layerSpacing overrides.',
  expectedBehavior:
    'Changing spacing moves all gaps; layerSpacing only changes the distance between layers.',
  controls: [
    { name: 'spacing', label: 'spacing', type: 'number', default: 40 },
    {
      name: 'layerSpacing',
      label: 'layerSpacing',
      type: 'number',
      default: 90,
    },
  ],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = {
      type: 'hierarchical',
      orientation: 'TB',
      spacing: Number(values.spacing),
      layerSpacing: Number(values.layerSpacing),
      autoRun: false,
    };
    element.runLayout();
  },
});
