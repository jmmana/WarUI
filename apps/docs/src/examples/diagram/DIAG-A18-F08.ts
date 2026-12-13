import { DiagramValidator, diagramRuleDegree } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F08',
  title: 'Minimum connections',
  description: 'A degree range with a minimum requires connections.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await new DiagramValidator([diagramRuleDegree({ task: { in: [1] } })]).validate({ nodes: [{ id: 't', type: 'task' }], edges: [] }));
    })();
  },
});
