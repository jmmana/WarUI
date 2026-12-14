import { diagramInteractionFidelity } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F17',
  title: 'Interaction fidelity',
  description: 'diagramInteractionFidelity() simplifies while panning large diagrams.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([10, 5000].map((n) => diagramInteractionFidelity({ panning: true, zooming: false, elementCount: n })));
  },
});
