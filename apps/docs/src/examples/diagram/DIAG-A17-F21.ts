import { diagramMinimapMap, diagramMinimapMarkers } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F21',
  title: 'Minimap markers',
  description: 'Selection and search matches appear as markers.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramMinimapMarkers(diagramMinimapMap({ x: 0, y: 0, width: 2000, height: 1000 }, { width: 200, height: 100 }, 0), [{ id: 'a', x: 0, y: 0, width: 100, height: 100 }, { id: 'b', x: 1000, y: 500, width: 100, height: 100 }], ['a'], ['b']));
  },
});
