import { DiagramValidator, diagramGroupIssues, diagramRuleLoops } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F19',
  title: 'Issues panel model',
  description: 'diagramGroupIssues() groups issues by severity or rule.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const r = await new DiagramValidator([diagramRuleLoops({})]).validate({ nodes: [], edges: [{ id: 's', from: 'a', to: 'a' }] }); return diagramGroupIssues(r.issues, 'severity'); })());
    })();
  },
});
