import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

function graph() {
  const nodes = [
    { id: 'q', text: 'Valid?', x: 0, y: 0 },
    { id: 'ok', text: 'Ship', x: 0, y: 0 },
    { id: 'bad', text: 'Fix', x: 0, y: 0 },
  ];
  const edges = [
    { from: 'q', to: 'bad', label: 'No' },
    { from: 'q', to: 'ok', label: 'Yes' },
  ];
  return { nodes, edges };
}

export default createDiagramFeatureExample({
  featureId: 'DIAG-A06-F11',
  title: 'Flowchart layout with decision branches',
  description: 'Yes branches come before No branches.',
  expectedBehavior: 'Edges labelled Yes sit left of those labelled No.',
  controls: [],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = { type: 'flowchart', autoRun: false };
    element.runLayout();
  },
});
