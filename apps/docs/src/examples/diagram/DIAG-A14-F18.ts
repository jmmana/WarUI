import { DiagramLazyChildren } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F18',
  title: 'Load errors, retry and cancel',
  description: 'Errors set an error state; retry loads again; cancel aborts.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { let fail = true; const l = new DiagramLazyChildren('p', () => (fail ? Promise.reject(new Error('x')) : Promise.resolve({ items: [1] }))); await l.expand(); const first = l.status; fail = false; await l.retry(); return { first, then: l.status }; })());
    })();
  },
});
