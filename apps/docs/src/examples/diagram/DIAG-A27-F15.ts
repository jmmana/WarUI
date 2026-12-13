import { diagramDiff } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F15',
  title: 'Controlled mode diffs',
  description: 'diagramDiff() computes the minimal change set.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramDiff([{ id: 'a', x: 1 }, { id: 'b', x: 2 }], [{ id: 'a', x: 9 }, { id: 'c', x: 3 }]));
  },
});
