import { diagramContextText } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F27',
  title: 'Localized contextual UI',
  description: 'diagramContextText() localizes strings and mirrors side for RTL.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['en', 'ar'].map((l) => diagramContextText('copy', l, { ar: { copy: 'نسخ' } }, { copy: 'Copy' })));
  },
});
