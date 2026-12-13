import { diagramCaretScreenPosition } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F21',
  title: 'Caret screen position',
  description: 'diagramCaretScreenPosition() follows zoom, pan, rotation and RTL.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramCaretScreenPosition({ x: 10, y: 0 }, { x: 100, y: 100 }, { x: 5, y: 5, zoom: 2 }), diagramCaretScreenPosition({ x: 10, y: 0 }, { x: 0, y: 0, rotation: 90 }, { x: 0, y: 0, zoom: 1 })]);
  },
});
