import { DiagramChangeTracker } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F14',
  title: 'Change tracking',
  description: 'DiagramChangeTracker lists added, modified and removed items.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const t = new DiagramChangeTracker([{ id: 'a', text: 'x', color: 'p' }]); t.update('a', { text: 'y', color: 'q' }); t.add({ id: 'n' }); t.remove('a'); return t.changes; })());
  },
});
