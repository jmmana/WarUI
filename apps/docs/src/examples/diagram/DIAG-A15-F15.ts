import { diagramPrintTiles } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F15',
  title: 'Tiled printing',
  description: 'diagramPrintTiles() splits a large diagram over pages.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramPrintTiles({ x: 0, y: 0, width: 2000, height: 1000 }, { width: 800, height: 600 }, { overlap: 20 }));
  },
});
