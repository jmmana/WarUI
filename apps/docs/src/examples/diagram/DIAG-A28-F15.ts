import { diagramSafeRender } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F15',
  title: 'Template failure isolation',
  description: 'diagramSafeRender() shows a placeholder when a template throws.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramSafeRender(() => { throw new Error('broken template'); }, 'placeholder'), diagramSafeRender(() => 'fine', 'placeholder')]);
  },
});
