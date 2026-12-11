import { diagramExternalDrop } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F27',
  title: 'External drag sources',
  description: 'diagramExternalDrop() maps outside payloads to nodes through a resolver.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramExternalDrop({ types: ['text/plain'], data: { 'text/plain': 'Report.pdf' } }, { x: 40, y: 40 }, (_t, v) => ({ id: 'ext', text: v })));
  },
});
