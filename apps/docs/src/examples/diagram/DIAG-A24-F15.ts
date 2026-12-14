import { mirrorLayout } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F15',
  title: 'RTL mirroring of automatic layouts',
  description: 'After a layout the node x positions can be mirrored for right-to-left reading, so a flow that starts left starts right.',
  expectedBehavior: 'With mirroring on, the hierarchical layout runs right to left; the model is the same graph with x reflected.',
  controls: [{ name: 'mirror', label: 'Mirror for RTL', type: 'checkbox', default: true }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 8);
    el.runLayout({ type: 'hierarchical', orientation: 'LR', viewportAfter: 'keepCurrent' });
    if (values.mirror) {
      const mirrored = mirrorLayout(el.model.nodes.map((n: { id: string; x: number; y: number; width: number }) => ({ id: n.id, x: n.x, y: n.y, width: n.width })));
      for (const n of mirrored) el.model.updateNode(n.id, { x: n.x });
      el.fitToContent();
    }
    addReadout(target).textContent = 'First node x: ' + Math.round(el.model.nodes[0]?.x ?? 0);
  },
});
