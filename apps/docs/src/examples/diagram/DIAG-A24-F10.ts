import { diagramLogicalAlign } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F10',
  title: 'Logical label alignment',
  description: 'diagramLogicalAlign() maps start, center and end to a physical side.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['ltr', 'rtl'] as const).map((d) => (['start', 'center', 'end'] as const).map((a) => diagramLogicalAlign(a, d))));
  },
});
