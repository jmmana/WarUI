import { diagramRestAdapter } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F20',
  title: 'REST adapter',
  description: 'diagramRestAdapter() loads nodes and edges from an endpoint.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const a = diagramRestAdapter({ baseUrl: '/api/graph', fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve({ nodes: [{ id: 'a' }], edges: [] }) }) }); return a.load(); })());
    })();
  },
});
