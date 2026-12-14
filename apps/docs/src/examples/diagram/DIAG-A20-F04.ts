import { DiagramModelApi } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F04',
  title: 'Data change events',
  description: 'dataChanged reports added, removed and updated items with fields.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const api = new DiagramModelApi(); const log: unknown[] = []; api.bus.on('dataChanged', (a) => log.push(a)); api.addNode({ id: 'a' }); api.updateNode('a', { x: 40 }); api.removeNode('a'); return log; })());
  },
});
