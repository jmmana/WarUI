import { DiagramAsyncContent } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F05',
  title: 'Async tooltip content',
  description: 'DiagramAsyncContent loads once and caches.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { let calls = 0; const a = new DiagramAsyncContent(() => { calls++; return Promise.resolve('Load: 42%'); }); await a.get('n1'); const text = await a.get('n1'); return { text, calls, state: a.state }; })());
    })();
  },
});
