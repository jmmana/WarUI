import { diagramRoundTrip } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F03',
  title: 'Lossless round trip',
  description: 'diagramRoundTrip() saves, loads and saves again and compares.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramRoundTrip({ nodes: [{ id: 'a', x: 1, y: 2, data: { k: [1, 2] } }] }, (d) => d));
  },
});
