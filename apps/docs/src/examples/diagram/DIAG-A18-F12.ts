import { DiagramValidator, diagramRuleSchema } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F12',
  title: 'Required fields',
  description: 'diagramRuleSchema() flags missing required data.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await new DiagramValidator([diagramRuleSchema({ person: { name: { required: true } } })]).validate({ nodes: [{ id: 'p', type: 'person', data: {} }], edges: [] }));
    })();
  },
});
