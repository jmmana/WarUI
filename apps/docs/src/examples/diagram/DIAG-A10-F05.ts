import { diagramSnapToGrid } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F05',
  title: 'Grid snap on drag',
  description: 'diagramSnapToGrid() snaps by top-left or centre.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['top-left', 'center'].map((a) => diagramSnapToGrid({ x: 13, y: 27, width: 50, height: 50 }, 10, a as 'center')));
  },
});
