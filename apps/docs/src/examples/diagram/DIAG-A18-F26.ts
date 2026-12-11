import { DiagramValidator, diagramLoadValidated, diagramRuleLoops } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F26',
  title: 'Strict and lenient loading',
  description: 'diagramLoadValidated() rejects or loads with a report.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const doc = { nodes: [], edges: [{ id: 's', from: 'a', to: 'a' }] }; const v = () => new DiagramValidator([diagramRuleLoops({})]); return { strict: (await diagramLoadValidated(doc, v(), 'strict')).loaded, lenient: (await diagramLoadValidated(doc, v(), 'lenient')).loaded }; })());
    })();
  },
});
