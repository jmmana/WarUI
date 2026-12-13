import { DiagramLazyChildren } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F17',
  title: 'Lazy child loading',
  description: 'DiagramLazyChildren loads children on first expand.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const l = new DiagramLazyChildren('p', () => Promise.resolve({ items: ['c1', 'c2'] })); await l.expand(); return { status: l.status, items: l.items }; })());
    })();
  },
});
