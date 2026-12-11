import { diagramResourceAllowed } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F22',
  title: 'No remote resources',
  description: 'diagramResourceAllowed() blocks remote URLs unless allowed.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['img/a.png', 'https://x.test/a.png'].flatMap((u) => [diagramResourceAllowed(u), diagramResourceAllowed(u, { allowRemote: true, allowList: ['x.test'] })]));
  },
});
