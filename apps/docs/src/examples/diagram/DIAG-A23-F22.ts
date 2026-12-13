import { diagramTargetSize, diagramZoomKey } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F22',
  title: 'Keyboard zoom and pan',
  description: 'diagramZoomKey() zooms and pans; targets are at least 24px.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify({ zoomed: diagramZoomKey({ x: 0, y: 0, zoom: 1 }, '+'), panned: diagramZoomKey({ x: 0, y: 0, zoom: 1 }, 'ArrowLeft'), button: diagramTargetSize(16) });
  },
});
