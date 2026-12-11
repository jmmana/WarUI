import { diagramImageDiff } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F11',
  title: 'Image comparison',
  description: 'diagramImageDiff() compares RGBA data with a tolerance.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramImageDiff([0, 0, 0, 255], [3, 0, 0, 255], 5), diagramImageDiff([0, 0, 0, 255], [200, 0, 0, 255])]);
  },
});
