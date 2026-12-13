import { diagramMinimapMap } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F01',
  title: 'Minimap scaling',
  description: 'diagramMinimapMap() scales the whole diagram into the overlay.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const m = diagramMinimapMap({ x: 0, y: 0, width: 2000, height: 1000 }, { width: 200, height: 100 }, 0); return { scale: m.scale, corner: m.toMini({ x: 2000, y: 1000 }) }; })());
  },
});
