import { DiagramValidator, diagramRulePredicate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F16',
  title: 'Blocking or warning mode',
  description: 'checkChange() blocks new errors only in blocking mode.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const v = new DiagramValidator([diagramRulePredicate('bad', () => 'nope')]); const before = { nodes: [], edges: [] }; const after = { nodes: [], edges: [{ id: '1', from: 'a', to: 'b' }] }; const warn = await v.checkChange(before, after); v.mode = 'blocking'; const block = await v.checkChange(before, after); return { warn: warn.allowed, block: block.allowed }; })());
    })();
  },
});
