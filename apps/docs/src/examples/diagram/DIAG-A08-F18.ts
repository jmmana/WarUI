import { DIAGRAM_BASIC_STENCIL, diagramPaletteValidate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F18',
  title: 'Declarative palette definitions',
  description: 'diagramPaletteValidate() reports invalid definitions.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramPaletteValidate(DIAGRAM_BASIC_STENCIL), diagramPaletteValidate([{ id: 'x', label: 'X', symbols: [{ id: 'a', label: 'A' }, { id: 'a', label: 'B' }] }])]);
  },
});
