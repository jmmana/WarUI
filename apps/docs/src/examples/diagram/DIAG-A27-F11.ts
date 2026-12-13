import { diagramIsServer, diagramServerPlaceholder } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F11',
  title: 'Server-safe import',
  description: 'diagramIsServer() and the placeholder avoid touching window.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify({ server: diagramIsServer({}), placeholder: diagramServerPlaceholder(800, 400) });
  },
});
