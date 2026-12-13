import { diagramKeyboardNewNodePosition } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F07',
  title: 'Add nodes by keyboard',
  description: 'diagramKeyboardNewNodePosition() finds a free spot near the focus.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramKeyboardNewNodePosition([{ x: 160, y: 0, width: 120, height: 60 }], { x: 0, y: 0, width: 120, height: 60 }, { x: 0, y: 0, width: 800, height: 600 }));
  },
});
