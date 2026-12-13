import { DiagramValidator, diagramRuleTypeMatrix } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F01',
  title: 'Node type rules',
  description: 'diagramRuleTypeMatrix() allows only declared type pairs.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await new DiagramValidator([diagramRuleTypeMatrix({ start: ['task'], task: ['end'] })]).validate({ nodes: [{ id: 'a', type: 'start' }, { id: 'b', type: 'end' }], edges: [{ id: 'x', from: 'a', to: 'b' }] }));
    })();
  },
});
