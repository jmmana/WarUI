import { diagramSimulate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F26',
  title: 'Simulated peers',
  description: 'diagramSimulate() checks convergence under reordering and duplicates.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramSimulate(5, 40, { seed: 3, duplicate: 0.3, reorder: true }));
  },
});
