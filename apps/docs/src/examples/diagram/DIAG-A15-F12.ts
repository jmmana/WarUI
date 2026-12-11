import { diagramPdfPlacement } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F12',
  title: 'PDF page placement',
  description: 'diagramPdfPlacement() fits the diagram on a page.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramPdfPlacement({ width: 1000, height: 500 }, 'A4', 'landscape'), diagramPdfPlacement({ width: 1000, height: 500 }, 'A4', 'portrait', 'fixed')]);
  },
});
