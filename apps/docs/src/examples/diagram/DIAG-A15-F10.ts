import { diagramJpegOptions } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F10',
  title: 'JPEG export options',
  description: 'diagramJpegOptions() requires a background and clamps quality.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramJpegOptions({}), diagramJpegOptions({ background: 'paper', quality: 0.8 })]);
  },
});
