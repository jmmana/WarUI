import { DiagramModelApi } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F11',
  title: 'Transactions',
  description: 'transaction() emits one coalesced event and rolls back on error.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const api = new DiagramModelApi(); let events = 0; api.bus.on('dataChanged', () => events++); api.transaction(() => { api.addNode({ id: 'a' }); api.addNode({ id: 'b' }); }); try { api.transaction(() => { api.addNode({ id: 'c' }); throw new Error('stop'); }); } catch { /* rolled back */ } return { events, c: api.getNode('c') }; })());
  },
});
