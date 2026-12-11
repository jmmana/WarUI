import { diagramLayoutReadingOrder, diagramLayoutSummary } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A06-F27',
  title: 'Layout-derived reading order',
  description: 'diagramLayoutReadingOrder() orders nodes by the visual layout, mirrored for right-to-left locales.',
  expectedBehavior: 'The readout gives the reading order and a spoken summary.',
  controls: [],
  async setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const nodes = [{ id: 'left', x: 0, y: 100 }, { id: 'right', x: 300, y: 100 }, { id: 'top', x: 150, y: 0 }].map((n) => ({ ...n, width: 100, height: 40 }));
    const order = diagramLayoutReadingOrder(nodes, 'TB', true);
    out.textContent = `${order.join(' > ')}. ${diagramLayoutSummary(nodes, [], 'TB', true)}`;
  },
});
