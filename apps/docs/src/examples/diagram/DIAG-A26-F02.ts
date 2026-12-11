import { DiagramCollab } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F02',
  title: 'Operation stream',
  description: 'Every local change is a serializable operation.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const c = new DiagramCollab('ana', { now: () => 0 }); const seen: unknown[] = []; c.subscribe((o) => seen.push(o)); c.local('add', 'n1', { x: 1 }); c.local('update', 'n1', { x: 2 }); return seen; })());
  },
});
