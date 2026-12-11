import { DIAGRAM_BASIC_STENCIL } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F01',
  title: 'Built-in stencil palette',
  description: 'DIAGRAM_BASIC_STENCIL lists the basic shapes.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(DIAGRAM_BASIC_STENCIL.map((g) => g.symbols.map((s) => s.label)));
  },
});
