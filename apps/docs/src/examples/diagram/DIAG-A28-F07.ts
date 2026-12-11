import { diagramTrustedTypesPolicy } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F07',
  title: 'Trusted Types',
  description: 'diagramTrustedTypesPolicy() creates a named policy when available.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramTrustedTypesPolicy(undefined).mode, diagramTrustedTypesPolicy({ createPolicy: () => ({}) }).mode]);
  },
});
