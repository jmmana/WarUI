import { diagramSafeUrl } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F04',
  title: 'URL policy',
  description: 'diagramSafeUrl() allows only configured schemes.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['https://a.test', 'javascript:alert(1)', 'JaVa\tscript:x', '/relative', 'data:text/html,x'].map((u) => [u, diagramSafeUrl(u)]));
  },
});
