import { diagramSnapRotation } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F22',
  title: 'Rotation snapping',
  description: 'diagramSnapRotation() snaps to increments and neighbour angles.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramSnapRotation(47), diagramSnapRotation(47, { neighbors: [49] })]);
  },
});
