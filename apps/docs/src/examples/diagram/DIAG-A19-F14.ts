import { diagramToolbarOverflow } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F14',
  title: 'Toolbar overflow',
  description: 'diagramToolbarOverflow() moves buttons that do not fit into a menu.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramToolbarOverflow([{ id: 'edit', width: 40 }, { id: 'copy', width: 40 }, { id: 'delete', width: 40 }], 100));
  },
});
