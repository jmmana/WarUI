import { DiagramSecurityError } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F21',
  title: 'Error model',
  description: 'DiagramSecurityError has a code, severity, message and source.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(new DiagramSecurityError('limit.nodes', 'error', 'Too many nodes', 'nodes').toJSON());
  },
});
