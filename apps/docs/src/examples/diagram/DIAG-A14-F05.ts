import { diagramFromNested } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F05',
  title: 'Nested children',
  description: 'diagramFromNested() generates edges from nesting.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramFromNested([{ id: 'a', children: [{ id: 'b' }, { id: 'c' }] }], { key: 'id' }));
  },
});
