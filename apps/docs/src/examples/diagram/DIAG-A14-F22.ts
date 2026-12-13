import { diagramValidateData } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F22',
  title: 'Adapter contract',
  description: 'Any object with load, loadChildren, save and dispose is an adapter.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const adapter = { load: () => Promise.resolve({ nodes: [{ id: 'a' }, { id: 'b' }], edges: [{ id: 'e', from: 'a', to: 'b' }] }), dispose() {} }; const data = await adapter.load(); return { nodes: data.nodes.length, issues: diagramValidateData(data.nodes, data.edges) }; })());
    })();
  },
});
