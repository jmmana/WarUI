import { diagramPickRenderer } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F05',
  title: 'Automatic renderer',
  description: 'diagramPickRenderer() picks by element count with hysteresis.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([100, 2000, 20000].map((n) => diagramPickRenderer(n)));
  },
});
