import { diagramLayersForOutput } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A11-F26',
  title: 'Layer export and print flags',
  description: 'diagramLayersForOutput() leaves non-exportable layers out.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramLayersForOutput([{ id: 'a' }, { id: 'review', exportable: false }], 'export'), diagramLayersForOutput([{ id: 'a' }, { id: 'review', printable: false }], 'print')]);
  },
});
