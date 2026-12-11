import { DiagramOfflineQueue } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F10',
  title: 'Offline queue',
  description: 'DiagramOfflineQueue holds edits and flushes in order.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const sent: string[] = []; const q = new DiagramOfflineQueue((o) => sent.push(o.id)); q.setOnline(false); q.push({ id: '1', user: 'bo', type: 'add' as const, target: 'n', patch: { x: 1 }, schemaVersion: 1, ts: 1 }); const pending = q.pending; q.setOnline(true); return { pending, sent }; })());
  },
});
