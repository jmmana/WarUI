import { diagramPulse } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F07',
  title: 'Pulse state',
  description: 'diagramPulse() gives ring scale and opacity over time, steady when motion is reduced.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([0, 500, 1000].map((t) => diagramPulse(t)).concat([diagramPulse(0, { reducedMotion: true })]));
  },
});
