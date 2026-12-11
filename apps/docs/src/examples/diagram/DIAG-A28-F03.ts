import { diagramSanitizeMarkup } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F03',
  title: 'Custom sanitizer',
  description: 'The extra option chains an application sanitizer.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramSanitizeMarkup('<b>hi</b>', { extra: (h) => h.replace('hi', 'hello') }));
  },
});
