import { DiagramLayoutJob } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F15',
  title: 'Layout off the main thread',
  description: 'DiagramLayoutJob reports whether it runs in a worker.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const job = new DiagramLayoutJob(() => Promise.resolve('positions'), { worker: true }); const result = await job.start(); return { result, mode: job.mode, state: job.state }; })());
    })();
  },
});
