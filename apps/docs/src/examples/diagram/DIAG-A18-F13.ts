import { diagramValidateField } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F13',
  title: 'Field validators',
  description: 'diagramValidateField() checks type, range, length and pattern.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramValidateField('age', 200, { type: 'number', max: 120 }), diagramValidateField('code', 'x', { pattern: '^[A-Z]+$', minLength: 2 })]);
  },
});
