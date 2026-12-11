import { diagramDetailTier } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F09',
  title: 'Level of detail tiers',
  description: 'diagramDetailTier() picks full, box or dot by on-screen size.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([1, 0.3, 0.05].map((z) => diagramDetailTier(120, 60, z)));
  },
});
