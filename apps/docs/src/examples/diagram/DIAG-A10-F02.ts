import { diagramGridLines } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F02',
  title: 'Dot grid',
  description: 'diagramGridLines() also returns dot positions at intersections.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramGridLines({ x: 0, y: 0, width: 100, height: 100 }).dots.slice(0, 6));
  },
});
