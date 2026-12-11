import { diagramPageTemplate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F16',
  title: 'Headers and footers',
  description: 'diagramPageTemplate() expands page tokens.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([1, 2, 3].map((page) => diagramPageTemplate('{title} - page {page} of {pages}', { page, pages: 3, title: 'Network map' })));
  },
});
