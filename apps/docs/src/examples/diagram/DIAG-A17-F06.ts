import { diagramMinimapRectZoom, diagramMinimapZoom } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F06',
  title: 'Zoom from the minimap',
  description: 'Wheel and rectangle resize zoom the main view around its centre.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify({ wheel: diagramMinimapZoom({ x: 0, y: 0, zoom: 1, width: 400, height: 300 }, 2).zoom, handles: diagramMinimapRectZoom({ x: 0, y: 0, zoom: 1, width: 400, height: 300 }, { x: 0, y: 0, width: 40, height: 30 }, { x: 0, y: 0, width: 20, height: 15 }).zoom });
  },
});
