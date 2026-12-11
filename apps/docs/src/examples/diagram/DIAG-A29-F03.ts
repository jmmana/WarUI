import { diagramSeededLayout } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F03',
  title: 'Seeded layouts',
  description: 'diagramSeededLayout() gives identical coordinates for the same seed.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify({ a: diagramSeededLayout(['n1', 'n2'], 7), b: diagramSeededLayout(['n1', 'n2'], 7), other: diagramSeededLayout(['n1', 'n2'], 8) });
  },
});
