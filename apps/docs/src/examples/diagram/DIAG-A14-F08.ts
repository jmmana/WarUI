import { diagramValidateData } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F08',
  title: 'Data validation',
  description: 'diagramValidateData() reports problems without throwing.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramValidateData([{ id: 'a' }, { id: 'a' }, { id: 'b' }], [{ from: 'a', to: 'zzz' }, { from: 'a', to: 'b' }, { from: 'b', to: 'a' }]));
  },
});
