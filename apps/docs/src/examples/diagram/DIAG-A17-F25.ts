import { DiagramViewportStore } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F25',
  title: 'Viewport API',
  description: 'DiagramViewportStore reads, sets and watches the viewport; two stores can be linked.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const a = new DiagramViewportStore({ x: 0, y: 0, zoom: 1, width: 400, height: 300 }); const b = new DiagramViewportStore({ x: 0, y: 0, zoom: 1, width: 400, height: 300 }); DiagramViewportStore.link(a, b); a.set({ zoom: 2 }); return b.get(); })());
  },
});
