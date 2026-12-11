import { diagramStableSnapshot } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F09',
  title: 'Stable snapshots',
  description: 'diagramStableSnapshot() sorts keys and rounds coordinates.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramStableSnapshot({ nodes: [{ y: 1.234, id: 'b', x: 2 }, { id: 'a', x: 1.26, y: 0 }], edges: [] }));
  },
});
