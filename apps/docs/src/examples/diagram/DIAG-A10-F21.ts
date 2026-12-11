import { diagramSnapEdgePoints } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F21',
  title: 'Edge point snapping',
  description: 'diagramSnapEdgePoints() snaps bend points to the grid and guides.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramSnapEdgePoints([{ x: 3, y: 3 }, { x: 13, y: 27 }, { x: 99, y: 99 }], 10));
  },
});
