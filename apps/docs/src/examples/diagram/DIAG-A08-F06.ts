import { diagramPaletteLayout } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F06',
  title: 'Icon grid, list and compact modes',
  description: 'diagramPaletteLayout() returns columns and label visibility per mode.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['grid', 'list', 'compact'].map((m) => diagramPaletteLayout(m as 'grid', 32, 240)));
  },
});
