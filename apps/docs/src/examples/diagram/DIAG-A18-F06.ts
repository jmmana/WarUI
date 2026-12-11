import { DiagramValidator, diagramRuleDegree } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F06',
  title: 'Degree limits',
  description: 'diagramRuleDegree() limits incoming and outgoing edges per type.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await new DiagramValidator([diagramRuleDegree({ start: { out: [1, 1] } })]).validate({ nodes: [{ id: 's', type: 'start' }], edges: [{ id: '1', from: 's', to: 'a' }, { id: '2', from: 's', to: 'b' }] }));
    })();
  },
});
