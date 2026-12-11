import { DIAGRAM_BASIC_STENCIL, diagramPaletteRenderItem } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F19',
  title: 'Custom item templates',
  description: 'diagramPaletteRenderItem() applies a render function.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramPaletteRenderItem(DIAGRAM_BASIC_STENCIL[0]!.symbols[0]!, (s) => `${s.label} (new)`));
  },
});
