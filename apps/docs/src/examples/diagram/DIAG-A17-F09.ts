import { diagramMinimapDescription, diagramMinimapKey } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F09',
  title: 'Keyboard minimap',
  description: 'diagramMinimapKey() pans and zooms; a description is announced.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const v = { x: 0, y: 0, zoom: 1, width: 400, height: 300 }; const k = diagramMinimapKey(diagramMinimapKey(v, 'ArrowRight'), '+'); return { k, said: diagramMinimapDescription(k, 120) }; })());
  },
});
