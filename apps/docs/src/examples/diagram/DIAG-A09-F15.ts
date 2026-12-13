import { diagramLaneEdit } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F15',
  title: 'Lanes',
  description: 'diagramLaneEdit adds, removes and renames lanes.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramLaneEdit.rename(diagramLaneEdit.add([{ id: 'a', size: 1 }], { id: 'b', size: 1 }), 'b', 'Review'));
  },
});
