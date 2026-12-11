import { diagramPaletteDockUpdate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F25',
  title: 'Floating palette panel',
  description: 'diagramPaletteDockUpdate() floats, moves, resizes, collapses and re-docks the panel.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramPaletteDockUpdate(diagramPaletteDockUpdate({ mode: 'docked', x: 0, y: 0, width: 200, height: 300 }, { type: 'float' }), { type: 'move', dx: 40, dy: 20 }));
  },
});
