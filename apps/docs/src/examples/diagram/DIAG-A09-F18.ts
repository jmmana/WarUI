import { diagramLaneEdit } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F18',
  title: 'Resize and reorder separators',
  description: 'diagramLaneEdit.resize() and move() change lanes.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramLaneEdit.move(diagramLaneEdit.resize([{ id: 'a', size: 100 }, { id: 'b', size: 100 }], 'a', 5), 0, 1));
  },
});
