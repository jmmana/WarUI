import { diagramA11yMirror } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F19',
  title: 'Accessible DOM mirror',
  description: 'diagramA11yMirror() lists nodes and their relations as text.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramA11yMirror([{ id: 'a', text: 'Gateway' }, { id: 'b', text: 'Service' }], [{ from: 'a', to: 'b' }]));
  },
});
