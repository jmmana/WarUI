import { diagramConstraintValidity } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F17',
  title: 'Constraint validity',
  description: 'diagramConstraintValidity() maps checks to validity messages.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramConstraintValidity([{ id: 'a', type: 'start' }, { id: 'b' }], [], { noOrphans: true, exactlyOneStart: true }));
  },
});
