import { diagramFormValue } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F16',
  title: 'Form control value',
  description: 'diagramFormValue() gives the serialized form value.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramFormValue([{ id: 'a' }, { id: 'b' }], [{ from: 'a', to: 'b' }]));
  },
});
