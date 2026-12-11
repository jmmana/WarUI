import { diagramActivateTool } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F14',
  title: 'Custom tools',
  description: 'diagramActivateTool() applies exclusivity rules.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramActivateTool({ name: 'pan', def: { cursor: 'grab', exclusive: false } }, { name: 'stamp', def: { cursor: 'copy', exclusive: true } }));
  },
});
