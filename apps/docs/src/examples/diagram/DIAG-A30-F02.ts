import { diagramApplyControl } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F02',
  title: 'Control panel',
  description: 'diagramApplyControl() binds a control to an option with limits.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([10, 0, 2].reduce((o, v) => diagramApplyControl(o, { name: 'zoom', type: 'number', default: 1, min: 0.5, max: 4 }, v), {}));
  },
});
