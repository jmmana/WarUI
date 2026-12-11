import { diagramPrintPreview, diagramPrintTiles } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F17',
  title: 'Print preview model',
  description: 'diagramPrintPreview() gives page navigation state.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramPrintPreview(diagramPrintTiles({ x: 0, y: 0, width: 2000, height: 1000 }, { width: 800, height: 600 }).tiles, 2, 0.5));
  },
});
