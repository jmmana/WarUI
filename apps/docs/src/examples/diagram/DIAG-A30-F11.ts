import { DiagramRegistry, diagramShapeHit } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F11',
  title: 'Custom shapes',
  description: 'DiagramRegistry and diagramShapeHit() define a shape with geometry and hit testing.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const r = new DiagramRegistry<{ geometry: (w: number, h: number) => { x: number; y: number }[]; anchors: () => Record<string, { x: number; y: number }> }>('shape'); const tri = { geometry: (w: number, h: number) => [{ x: 0, y: h }, { x: w / 2, y: 0 }, { x: w, y: h }], anchors: () => ({}) }; r.register('triangle', tri); return { names: r.names, inside: diagramShapeHit(tri, 100, 100, { x: 50, y: 60 }), outside: diagramShapeHit(tri, 100, 100, { x: 5, y: 10 }) }; })());
  },
});
