import { diagramTypedData } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F06',
  title: 'Generic typings',
  description: 'diagramTypedData() reports data that does not match the declared shape.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramTypedData({ id: 'string', cpu: 'number' }, { id: 'srv-1', cpu: '90%' }));
  },
});
