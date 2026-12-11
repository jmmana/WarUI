import { diagramPaletteInsertPoint } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F03',
  title: 'Click inserts at a predictable place',
  description: 'diagramPaletteInsertPoint() uses the selection or the viewport centre.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramPaletteInsertPoint({ x: 0, y: 0, width: 800, height: 600 }), diagramPaletteInsertPoint({ x: 0, y: 0, width: 800, height: 600 }, { x: 10, y: 10, width: 100, height: 40 })]);
  },
});
