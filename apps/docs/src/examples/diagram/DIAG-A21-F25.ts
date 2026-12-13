import { diagramOffscreenSupport } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F25',
  title: 'OffscreenCanvas worker',
  description: 'diagramOffscreenSupport() reports where drawing can run.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramOffscreenSupport({ OffscreenCanvas: 1, Worker: 1 }), diagramOffscreenSupport({})]);
  },
});
