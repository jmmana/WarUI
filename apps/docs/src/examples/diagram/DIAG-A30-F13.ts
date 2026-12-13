import { DiagramRegistry } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F13',
  title: 'Custom edge types and routers',
  description: 'A router registry compares a custom route with a straight one.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const r = new DiagramRegistry<(a: { x: number; y: number }, b: { x: number; y: number }) => { x: number; y: number }[]>('router'); r.register('elbow', (a, b) => [a, { x: b.x, y: a.y }, b]); r.register('straight', (a, b) => [a, b]); return r.names.map((n) => [n, r.get(n)!({ x: 0, y: 0 }, { x: 100, y: 50 })]); })());
  },
});
