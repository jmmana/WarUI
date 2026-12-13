import { DiagramValidator, diagramIssueMarker, diagramRulePredicate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F14',
  title: 'Issue markers',
  description: 'diagramIssueMarker() gives badge, severity and tooltip text.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const r = await new DiagramValidator([diagramRulePredicate('x', () => 'Not allowed')]).validate({ nodes: [], edges: [{ id: 'e', from: 'a', to: 'b' }] }); return diagramIssueMarker(r.issues, 'e'); })());
    })();
  },
});
