import { diagramRoleCan } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F21',
  title: 'Roles',
  description: 'diagramRoleCan() maps roles to permitted actions.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['viewer', 'commenter', 'editor', 'owner'] as const).map((r) => [r, diagramRoleCan(r, 'comment'), diagramRoleCan(r, 'edit')]));
  },
});
