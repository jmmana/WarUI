import { diagramPopoverPlacement } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F03',
  title: 'Tooltip placement',
  description: 'diagramPopoverPlacement() flips at the edge and aims an arrow.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramPopoverPlacement({ x: 100, y: 10, width: 50, height: 20 }, { width: 80, height: 30 }, { width: 400, height: 300 }, { side: 'top' }));
  },
});
