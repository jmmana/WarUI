import { DiagramValidator, diagramRulePredicate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F17',
  title: 'Per-rule mode',
  description: 'A rule\'s own mode overrides the global one.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const hard = { ...diagramRulePredicate('hard', () => 'x'), mode: 'blocking' as const }; const v = new DiagramValidator([hard]); const r = await v.checkChange({ nodes: [], edges: [] }, { nodes: [], edges: [{ id: '1', from: 'a', to: 'b' }] }); return { globalMode: v.mode, allowed: r.allowed }; })());
    })();
  },
});
