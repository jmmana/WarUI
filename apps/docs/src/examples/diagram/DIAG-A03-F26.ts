import { DiagramSpatialIndex } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A03-F26',
  title: 'Large-graph routing performance',
  description: 'DiagramSpatialIndex answers which obstacles are near a route without scanning every node.',
  expectedBehavior: 'Change the node count; the query touches only a few candidates.',
  controls: [{ name: 'count', label: 'Nodes', type: 'number', default: 5000, min: 100, max: 20000 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const index = new DiagramSpatialIndex(200);
    const count = Number(values.count);
    for (let i = 0; i < count; i++) index.insert(`n${i}`, { x: (i % 100) * 150, y: Math.floor(i / 100) * 100, width: 120, height: 60 });
    const found = index.query({ x: 0, y: 0, width: 300, height: 150 });
    out.textContent = `${count} nodes indexed; ${found.length} candidates near the route`;
  },
});
