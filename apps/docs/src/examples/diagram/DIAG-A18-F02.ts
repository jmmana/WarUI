import { DiagramValidator, diagramRulePortTypes } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F02',
  title: 'Port type rules',
  description: 'diagramRulePortTypes() checks roles and data types.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await new DiagramValidator([diagramRulePortTypes()]).validate({ nodes: [], edges: [{ id: '1', from: 'a', to: 'b', fromPort: 'o', toPort: 'i' }], ports: { 'a.o': { dataType: 'number', role: 'out' }, 'b.i': { dataType: 'string', role: 'in' } } }));
    })();
  },
});
