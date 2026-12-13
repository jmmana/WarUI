import { diagramLabelCull } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F10',
  title: 'Label culling',
  description: 'diagramLabelCull() hides small and overlapping labels by priority.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramLabelCull([{ id: 'a', x: 0, y: 0, width: 50, height: 10, priority: 1, fontSize: 12 }, { id: 'b', x: 20, y: 0, width: 50, height: 10, priority: 5, fontSize: 12 }, { id: 'c', x: 100, y: 0, width: 50, height: 10, fontSize: 12 }], 1));
  },
});
