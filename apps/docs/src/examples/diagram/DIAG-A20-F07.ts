import { DiagramModelApi } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F07',
  title: 'Add nodes and links',
  description: 'addNode fills in ids, sizes and positions.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const api = new DiagramModelApi(); const a = api.addNode({}); const b = api.addNode({ x: 300 }); return { a, link: api.addLink({ from: a.id, to: b.id }) }; })());
  },
});
