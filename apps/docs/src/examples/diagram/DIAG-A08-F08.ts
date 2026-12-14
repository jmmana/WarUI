import { diagramToolInitial, diagramToolSet } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F08',
  title: 'Tool modes',
  description: 'diagramToolSet() switches between pointer, pan, connector, shape and freehand.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramToolSet(diagramToolInitial(), 'connector'));
  },
});
