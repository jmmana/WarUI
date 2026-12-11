import { diagramOverscan } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F08',
  title: 'Overscan',
  description: 'diagramOverscan() widens the rendered area and grows with pan speed.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramOverscan({ x: 0, y: 0, width: 800, height: 600 }, 200), diagramOverscan({ x: 0, y: 0, width: 800, height: 600 }, 200, 3)]);
  },
});
