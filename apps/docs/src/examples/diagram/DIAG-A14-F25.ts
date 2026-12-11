import { DiagramViewportLoader } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F25',
  title: 'Viewport-based loading',
  description: 'DiagramViewportLoader reports which tiles still need data.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const v = new DiagramViewportLoader(1000); const first = v.missing({ x: 0, y: 0, width: 1500, height: 100 }); first.forEach((r) => v.markLoaded(r)); return { first: first.length, after: v.missing({ x: 0, y: 0, width: 1500, height: 100 }).length }; })());
  },
});
