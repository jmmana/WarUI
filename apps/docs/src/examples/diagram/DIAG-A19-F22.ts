import { diagramEdgeBend, diagramEdgeHandles } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F22',
  title: 'Edge handles',
  description: 'diagramEdgeHandles() and diagramEdgeBend move, add and remove bend points.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const r = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }]; return { handles: diagramEdgeHandles(r).map((h) => h.kind), added: diagramEdgeBend.add(r, 0, { x: 5, y: 0 }).length, removed: diagramEdgeBend.remove(r, 1).length }; })());
  },
});
