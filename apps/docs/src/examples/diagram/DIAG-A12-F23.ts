import { DiagramKeymap } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F23',
  title: 'Command palette',
  description: 'palette() lists labels, bindings and enabled state.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(new DiagramKeymap().palette([{ id: 'copy', label: 'Copy' }, { id: 'paste', label: 'Paste', enabled: false }], 'p'));
  },
});
