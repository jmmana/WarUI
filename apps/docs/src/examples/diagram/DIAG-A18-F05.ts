import { DiagramValidator, diagramRuleLoops } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F05',
  title: 'Self loops and duplicates',
  description: 'diagramRuleLoops() controls self connections and parallel edges.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await new DiagramValidator([diagramRuleLoops({})]).validate({ nodes: [], edges: [{ id: 's', from: 'a', to: 'a' }, { id: '1', from: 'a', to: 'b' }, { id: '2', from: 'a', to: 'b' }] }));
    })();
  },
});
