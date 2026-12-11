import { diagramClipboardStrategy } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A13-F21',
  title: 'Clipboard fallback',
  description: 'diagramClipboardStrategy() falls back to DOM clipboard events.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramClipboardStrategy({ asyncApi: true }), diagramClipboardStrategy({ asyncApi: true, permission: 'denied' }), diagramClipboardStrategy({ asyncApi: false })]);
  },
});
