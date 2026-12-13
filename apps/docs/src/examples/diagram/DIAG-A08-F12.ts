import { diagramSmoothStroke } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F12',
  title: 'Freehand strokes',
  description: 'diagramSmoothStroke() smooths a recorded stroke into a path.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramSmoothStroke([{ x: 0, y: 0 }, { x: 5, y: 9 }, { x: 10, y: 1 }, { x: 15, y: 8 }], 0.5));
  },
});
