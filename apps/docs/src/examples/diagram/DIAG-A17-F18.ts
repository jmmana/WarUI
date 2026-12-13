import { diagramReveal, diagramVisibleWorld } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F18',
  title: 'Reveal an element',
  description: 'diagramReveal() centres and optionally zooms an element.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramVisibleWorld(diagramReveal({ x: 0, y: 0, zoom: 1, width: 400, height: 300 }, { x: 1000, y: 500, width: 100, height: 100 }, 2)));
  },
});
