import { diagramGroupMembershipCheck } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F10',
  title: 'Membership rules',
  description: 'diagramGroupMembershipCheck() returns a reason when rejected.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramGroupMembershipCheck({ id: 'n', type: 'task' }, { id: 'g', type: 'lane' }, 'enter'), diagramGroupMembershipCheck({ id: 'n', type: 'note' }, { id: 'g', type: 'lane' }, 'enter', (n) => n.type === 'task' || 'only tasks')]);
  },
});
