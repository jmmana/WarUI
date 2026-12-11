import { DiagramLazyGroup } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F26',
  title: 'Lazy group children',
  description: 'DiagramLazyGroup loads children on first expand with error and retry.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(await (async () => { const g = new DiagramLazyGroup(async () => [1, 2]); const s = await g.expand(); return [s, g.children]; })());
  },
});
