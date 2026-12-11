import { diagramGuides } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F13',
  title: 'User guides',
  description: 'diagramGuides creates, moves, locks, removes and serializes guides.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramGuides.parse(diagramGuides.serialize(diagramGuides.lock(diagramGuides.add([], 'x', 100), 'g1'))));
  },
});
