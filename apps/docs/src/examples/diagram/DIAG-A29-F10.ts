import { DIAGRAM_REPRODUCIBLE_RENDER } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F10',
  title: 'Reproducible rendering',
  description: 'DIAGRAM_REPRODUCIBLE_RENDER fixes DPR, font, caret and viewport.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(DIAGRAM_REPRODUCIBLE_RENDER);
  },
});
