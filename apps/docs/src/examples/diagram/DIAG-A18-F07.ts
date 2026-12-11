import { DiagramValidator, diagramRulePortCapacity } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F07',
  title: 'Port capacity',
  description: 'diagramRulePortCapacity() limits connections per port.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await new DiagramValidator([diagramRulePortCapacity()]).validate({ nodes: [], edges: [{ id: '1', from: 'a', to: 'x', fromPort: 'o' }, { id: '2', from: 'a', to: 'y', fromPort: 'o' }], ports: { 'a.o': { maxConnections: 1 } } }));
    })();
  },
});
