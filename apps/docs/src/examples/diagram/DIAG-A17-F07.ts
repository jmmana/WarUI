import { diagramMinimapStyle } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F07',
  title: 'Minimap element styles',
  description: 'Full shapes, simple boxes or colour by a data field.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['full', 'simple', 'field'] as const).map((m) => diagramMinimapStyle({ x: 0, y: 0, width: 1, height: 1, shape: 'ellipse', data: { status: 'down' } }, m, 'status', { down: 'danger' })));
  },
});
