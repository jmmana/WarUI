import { diagramToolInitial, diagramToolSet, diagramToolTemporaryPan } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F09',
  title: 'Temporary pan',
  description: 'diagramToolTemporaryPan() restores the previous tool on release.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramToolTemporaryPan(diagramToolSet(diagramToolInitial(), 'shape'), true).tool, diagramToolTemporaryPan(diagramToolTemporaryPan(diagramToolSet(diagramToolInitial(), 'shape'), true), false).tool]);
  },
});
