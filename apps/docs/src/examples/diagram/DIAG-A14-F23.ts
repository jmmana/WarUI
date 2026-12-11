import { DiagramLazyChildren } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F23',
  title: 'Paged children',
  description: 'loadMore() fetches the next page of a large child set.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const l = new DiagramLazyChildren('p', (_id, { page }) => Promise.resolve({ items: [`row ${page * 2}`, `row ${page * 2 + 1}`], hasMore: page < 1 })); await l.expand(); const more = l.hasMore; await l.loadMore(); return { more, items: l.items, done: !l.hasMore }; })());
    })();
  },
});
