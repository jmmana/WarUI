import { diagramSanitizeMarkup } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F02',
  title: 'Sanitized HTML labels',
  description: 'diagramSanitizeMarkup() keeps an allowlist of tags.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramSanitizeMarkup('<b>bold</b><script>x()</script><img src=x onerror=y>'));
  },
});
