import { createDiagramModel, createErTableNode } from '@warlockcode/warui-core';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F07',
  title: 'Viewport virtualization',
  description: 'A schema of 200 tables and 3,000 columns. Only the tables and relationships near the viewport are drawn.',
  expectedBehavior: 'While panning, the rendered count stays proportional to the viewport area. Turning virtualization off draws every table.',
  controls: [
    { name: 'virtualizationEnabled', label: 'Virtualization', type: 'checkbox', default: true },
    { name: 'virtualizationBuffer', label: 'Overscan', type: 'number', default: 200, min: 0, max: 2000 },
  ],
  setup(element) {
    const model = createDiagramModel();
    for (let t = 0; t < 200; t += 1)
      model.addNode(
        createErTableNode({
          id: `t${t}`,
          name: `table_${t}`,
          x: (t % 20) * 320,
          y: Math.floor(t / 20) * 500,
          columns: Array.from({ length: 15 }, (_, c) => ({ id: `t${t}.c${c}`, name: `col_${c}`, type: 'text', pk: c === 0 })),
        }),
      );
    for (let t = 1; t < 200; t += 1)
      model.addConnector({ id: `r${t}`, source: { nodeId: `t${t - 1}` }, target: { nodeId: `t${t}` } });
    element.model = model;
  },
});
