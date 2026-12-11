import { DiagramValidator, diagramRuleTypeCount } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F09',
  title: 'Node type counts',
  description: 'diagramRuleTypeCount() enforces how many nodes of a type exist.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await new DiagramValidator([diagramRuleTypeCount({ start: [1, 1], end: [1] })]).validate({ nodes: [{ id: 's1', type: 'start' }, { id: 's2', type: 'start' }], edges: [] }));
    })();
  },
});
