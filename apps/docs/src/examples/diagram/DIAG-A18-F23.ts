import { DiagramValidator } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F23',
  title: 'Async rules',
  description: 'Rules may return promises, for example a server lookup.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await new DiagramValidator([{ id: 'server', check: async () => { await Promise.resolve(); return [{ target: 'n1', message: 'Unknown reference id' }]; } }]).validate({ nodes: [], edges: [] }));
    })();
  },
});
