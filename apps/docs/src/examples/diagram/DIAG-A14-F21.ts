import { diagramRestAdapter, diagramSyncChanges } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F21',
  title: 'Save changes remotely',
  description: 'diagramSyncChanges() sends create, update and delete calls and applies server keys.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const a = diagramRestAdapter({ baseUrl: '/api', fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve({ keys: { tmp: 'srv-1' } }) }) }); return diagramSyncChanges(a, { added: [{ id: 'tmp' }], modified: [], removed: ['x'] }, 'item'); })());
    })();
  },
});
