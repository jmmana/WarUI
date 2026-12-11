import { diagramRenderWith } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F04',
  title: 'Tooltip templates',
  description: 'diagramRenderWith() uses a template when given.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramRenderWith({ name: 'Server' }, {}, (i) => `${i.name} (custom)`, (i) => i.name), diagramRenderWith({ name: 'Server' }, {}, undefined, (i) => i.name)]);
  },
});
