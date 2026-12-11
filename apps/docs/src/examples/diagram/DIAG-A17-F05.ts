import { diagramMinimapMap, diagramMinimapPan } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F05',
  title: 'Click to centre',
  description: 'A click on the minimap centres the view there.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramMinimapPan(diagramMinimapMap({ x: 0, y: 0, width: 2000, height: 1000 }, { width: 200, height: 100 }, 0), { x: 0, y: 0, zoom: 1, width: 400, height: 300 }, { x: 150, y: 25 }));
  },
});
