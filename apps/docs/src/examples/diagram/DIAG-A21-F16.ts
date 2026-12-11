import { DiagramLayoutJob } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F16',
  title: 'Layout progress and cancel',
  description: 'Progress callbacks and cancel() on a layout job.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const seen: number[] = []; const job = new DiagramLayoutJob((ctx) => { ctx.progress(0.25); ctx.progress(0.75); return Promise.resolve(1); }, { onProgress: (p) => seen.push(p) }); await job.start(); const j2 = new DiagramLayoutJob(() => { j2.cancel(); return Promise.resolve(1); }); await j2.start(); return { seen, cancelled: j2.state }; })());
    })();
  },
});
