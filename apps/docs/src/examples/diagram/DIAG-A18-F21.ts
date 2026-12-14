import { DiagramValidator, diagramRulePredicate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F21',
  title: 'Validation events',
  description: 'on() reports validated and blocked events.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const v = new DiagramValidator([{ ...diagramRulePredicate('bad', () => 'x'), mode: 'blocking' }]); const log: string[] = []; v.on((e) => log.push(e.type)); await v.checkChange({ nodes: [], edges: [] }, { nodes: [], edges: [{ id: '1', from: 'a', to: 'b' }] }); return log; })());
    })();
  },
});
