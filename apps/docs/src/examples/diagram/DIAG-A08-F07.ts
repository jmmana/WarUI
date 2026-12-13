import { DIAGRAM_BASIC_STENCIL, diagramPaletteHoverPreview } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F07',
  title: 'Hover preview',
  description: 'diagramPaletteHoverPreview() returns an enlarged preview with name and description.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramPaletteHoverPreview(DIAGRAM_BASIC_STENCIL[0]!.symbols[1]!));
  },
});
