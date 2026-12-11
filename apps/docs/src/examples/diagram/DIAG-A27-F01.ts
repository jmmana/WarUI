import { diagramCreateInstance } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F01',
  title: 'Core factory',
  description: 'diagramCreateInstance() builds an instance with no framework.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const i = diagramCreateInstance({}, { zoom: 1 }); i.update({ zoom: 2 }); return { options: i.options, state: i.lifecycle.state }; })());
  },
});
