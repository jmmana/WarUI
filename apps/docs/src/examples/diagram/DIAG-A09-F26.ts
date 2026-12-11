import { DiagramLazyGroup } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F26',
  title: 'Lazy group children',
  description:
    'DiagramLazyGroup loads children on first expand with error and retry.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    const g = new DiagramLazyGroup(() => Promise.resolve([1, 2]));
    out.textContent = JSON.stringify({ status: g.status });
    void g.expand().then((status) => {
      out.textContent = JSON.stringify({ status, children: g.children });
    });
  },
});
