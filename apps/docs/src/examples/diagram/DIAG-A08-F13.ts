import { diagramToolAfterUse, diagramToolInitial, diagramToolSet } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F13',
  title: 'Sticky or one-shot tools',
  description: 'diagramToolAfterUse() reverts one-shot tools to the pointer.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramToolAfterUse(diagramToolSet(diagramToolInitial(), 'shape')).tool, diagramToolAfterUse(diagramToolSet(diagramToolInitial(true), 'shape')).tool]);
  },
});
