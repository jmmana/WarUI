import { DiagramFrameScheduler } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F13',
  title: 'Frame scheduling',
  description: 'DiagramFrameScheduler coalesces invalidations and merges dirty regions.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const q: (() => void)[] = []; const drawn: unknown[] = []; const s = new DiagramFrameScheduler((f) => q.push(f), (r) => drawn.push(r)); s.invalidate({ x: 0, y: 0, width: 10, height: 10 }); s.invalidate({ x: 20, y: 20, width: 10, height: 10 }); q[0]!(); return { scheduled: q.length, drawn }; })());
  },
});
