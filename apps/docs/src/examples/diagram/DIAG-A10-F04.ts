import { diagramGridLines } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F04',
  title: 'Zoom-adaptive grid',
  description: 'The step grows when zoomed out so the grid never becomes solid.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([1, 0.25, 0.05].map((zoom) => diagramGridLines({ x: 0, y: 0, width: 1000, height: 10 }, { zoom }).step));
  },
});
