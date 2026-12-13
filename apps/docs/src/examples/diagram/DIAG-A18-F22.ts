import { DiagramValidator, diagramRuleGraph } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F22',
  title: 'Graph rules',
  description: 'diagramRuleGraph() checks orphans, roots and reachability.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await new DiagramValidator([diagramRuleGraph({ noOrphans: true, reachableFrom: 'a' })]).validate({ nodes: [{ id: 'a', type: 't' }, { id: 'b', type: 't' }, { id: 'o', type: 't' }], edges: [{ id: '1', from: 'a', to: 'b' }] }));
    })();
  },
});
