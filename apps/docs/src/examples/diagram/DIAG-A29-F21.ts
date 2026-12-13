import { diagramModalityProfile } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F21',
  title: 'Input modalities',
  description: 'diagramModalityProfile() gives hit sizes and gestures per modality.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['mouse', 'touch', 'pen', 'coarse', 'keyboard'] as const).map((m) => [m, diagramModalityProfile(m)]));
  },
});
