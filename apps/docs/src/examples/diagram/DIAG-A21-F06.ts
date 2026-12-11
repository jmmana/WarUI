import { diagramCanvasBacking } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F06',
  title: 'High-DPI canvas',
  description: 'diagramCanvasBacking() scales by devicePixelRatio.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([1, 2, 3].map((dpr) => diagramCanvasBacking(400, 300, dpr)));
  },
});
