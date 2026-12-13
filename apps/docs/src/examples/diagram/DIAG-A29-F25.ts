import { diagramValidateInput } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F25',
  title: 'Input validation',
  description: 'diagramValidateInput() reports structured data errors.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramValidateInput([{ id: 'a', x: 0, y: 0, type: 'task' }, { id: 'a', x: 'bad', y: 0, type: 'zzz' }], [{ from: 'a', to: 'q' }], ['task']));
  },
});
