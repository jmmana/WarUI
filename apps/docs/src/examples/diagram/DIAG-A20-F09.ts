import { DiagramModelApi } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F09',
  title: 'Partial updates',
  description: 'updateNode() merges shallowly or by deep path.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const api = new DiagramModelApi(); api.addNode({ id: 'a' }); api.updateNode('a', { x: 10 }); api.updateNode('a', { 'style.fill': 'accent' }, true); return api.getNode('a'); })());
  },
});
