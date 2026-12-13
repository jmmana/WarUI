import { diagramValidateIncoming } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F22',
  title: 'Incoming operation hook',
  description: 'diagramValidateIncoming() checks role, schema, size and a host hook.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramValidateIncoming({ id: '1', user: 'bo', type: 'add' as const, target: 'n', patch: { x: 1 }, schemaVersion: 1, ts: 1 }, { role: 'viewer', schemaVersion: 1 }), diagramValidateIncoming({ id: '1', user: 'bo', type: 'add' as const, target: 'n', patch: { x: 1 }, schemaVersion: 1, ts: 1 }, { role: 'editor', schemaVersion: 1 }).ok, diagramValidateIncoming({ id: '1', user: 'bo', type: 'add' as const, target: 'n', patch: { x: 1 }, schemaVersion: 1, ts: 1 }, { role: 'editor', schemaVersion: 1, hook: () => false })]);
  },
});
