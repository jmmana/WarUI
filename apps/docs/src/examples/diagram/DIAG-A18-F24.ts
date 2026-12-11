import { DiagramValidator, diagramRulePredicate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F24',
  title: 'Disable and suppress',
  description: 'setEnabled() and suppress() silence rules and issues with a reason.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const v = new DiagramValidator([diagramRulePredicate('x', () => 'm')]); v.suppress('x', '1', 'accepted by ops'); const r = await v.validate({ nodes: [], edges: [{ id: '1', from: 'a', to: 'b' }] }); return { issues: r.issues.length, suppressed: r.suppressed, reasons: v.suppressionReasons }; })());
    })();
  },
});
