import { DiagramRecorder } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F25',
  title: 'Event recorder',
  description: 'DiagramRecorder captures a local trace and replays it.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const r = new DiagramRecorder(() => 0, true); r.record('addNode', { id: 'a' }); r.record('addNode', { id: 'b' }); const replayed: unknown[] = []; const n = DiagramRecorder.replay(r.serialize(), { addNode: (a) => replayed.push(a) }); return { n, replayed }; })());
  },
});
