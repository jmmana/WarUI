import { diagramSearchNested } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F17',
  title: 'Search nested levels',
  description: 'Results from hidden levels carry their breadcrumb path.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramSearchNested({ root: [{ id: 'a', text: 'Gateway' }], 'root/sub': [{ id: 'z', text: 'Gateway 2', path: ['root', 'sub'] }] }, 'gateway'));
  },
});
