import { DiagramLwwMap } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F13',
  title: 'CRDT adapter',
  description: 'DiagramLwwMap merges replicas deterministically.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const a = new DiagramLwwMap(), b = new DiagramLwwMap(); a.set('n', 'x', 1, 1, 'a'); b.set('n', 'x', 2, 2, 'b'); a.merge(b); b.merge(a); return { a: a.get('n'), b: b.get('n') }; })());
  },
});
