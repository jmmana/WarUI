import { diagramLevelOfDetail } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A02-F26',
  title: 'Level of detail',
  description: 'diagramLevelOfDetail() simplifies shadows, icons and templates when zoomed out.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([1, 0.4, 0.1].map((z) => diagramLevelOfDetail(z)));
  },
});
