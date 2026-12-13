import { DIAGRAM_BASIC_STENCIL, diagramPaletteNodeAt } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F02',
  title: 'Drop creates a centred node',
  description: 'diagramPaletteNodeAt() centres the node on the drop point.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramPaletteNodeAt(DIAGRAM_BASIC_STENCIL[0]!.symbols[0]!, { x: 100, y: 100 }, 'n1'));
  },
});
