import { diagramEventName, diagramNodeSlot } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A02-F14',
  title: 'Framework node templates',
  description: 'diagramNodeSlot() lets React, Vue, Angular and Svelte render node content while the core owns geometry.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['react', 'vue', 'angular', 'svelte'].map((fw) => ({ fw, slot: diagramNodeSlot({ id: 'task', x: 40, y: 40, width: 140, height: 60 }, (n) => `<TaskCard id="${n.id}"/>`), mount: diagramEventName('templateMount', fw as 'react') })));
  },
});
