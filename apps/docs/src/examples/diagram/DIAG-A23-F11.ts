import { diagramEditKey } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F11',
  title: 'Edit and delete keys',
  description: 'diagramEditKey() maps F2, Enter and Delete.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['F2', 'Enter', 'Delete', 'x'].map((k) => [k, diagramEditKey(k)]));
  },
});
