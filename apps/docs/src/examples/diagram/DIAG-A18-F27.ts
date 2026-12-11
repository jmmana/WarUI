import { DiagramValidator, diagramRuleNoCycles, diagramRuleSchema } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F27',
  title: 'Incremental validation',
  description: 'revalidate() reruns element rules for changed elements and graph rules always.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const v = new DiagramValidator([diagramRuleSchema({ t: { n: { required: true } } }), diagramRuleNoCycles()]); const m = { nodes: [{ id: 'a', type: 't' }, { id: 'b', type: 't' }], edges: [] }; return [(await v.revalidate(m, ['a'])).ran, (await v.revalidate(m, ['zzz'])).ran]; })());
    })();
  },
});
