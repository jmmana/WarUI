import { diagramDiff, diagramReduce } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F18',
  title: 'Store recipe',
  description: 'diagramReduce() keeps the model in a store with change sets as actions.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const cs = diagramDiff([{ id: 'a', x: 1 }, { id: 'b', x: 2 }], [{ id: 'a', x: 9 }, { id: 'c', x: 3 }]); const s1 = diagramReduce({ items: [{ id: 'a', x: 1 }, { id: 'b', x: 2 }], past: [], future: [] }, { type: 'apply', cs }); return s1.items; })());
  },
});
