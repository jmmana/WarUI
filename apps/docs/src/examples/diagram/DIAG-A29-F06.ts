import { DiagramSettled } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F06',
  title: 'Settled signal',
  description: 'DiagramSettled resolves when all work is done.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const s = new DiagramSettled(); s.begin(); s.begin(); s.end(); s.end(); await s.whenSettled(); return 'settled'; })());
    })();
  },
});
