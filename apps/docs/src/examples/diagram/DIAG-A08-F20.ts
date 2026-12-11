import { DIAGRAM_BASIC_STENCIL, diagramPaletteMutate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F20',
  title: 'Runtime palette changes',
  description: 'diagramPaletteMutate adds, removes, updates and disables entries.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramPaletteMutate.setDisabled(diagramPaletteMutate.removeSymbol(DIAGRAM_BASIC_STENCIL, 'note'), 'rect', true)[0]!.symbols.map((s) => [s.id, !!s.disabled]));
  },
});
