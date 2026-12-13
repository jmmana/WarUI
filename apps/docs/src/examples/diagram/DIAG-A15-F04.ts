import { diagramMigrate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F04',
  title: 'Format migrations',
  description: 'diagramMigrate() upgrades old documents step by step.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramMigrate({ formatVersion: 1, nodes: [] }, { 1: (d) => ({ ...d, layers: [] }), 2: (d) => ({ ...d, viewport: { zoom: 1 } }) }, 3));
  },
});
