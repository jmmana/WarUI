import { diagramValidateDocument } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F09',
  title: 'Document schema',
  description: 'diagramValidateDocument() reports schema errors with paths.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramValidateDocument({ nodes: [{ id: 1 }] }).map((e) => e.toJSON()));
  },
});
