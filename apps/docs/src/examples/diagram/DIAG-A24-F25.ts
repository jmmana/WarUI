import { diagramExportTextAttrs } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F25',
  title: 'Export keeps direction and language',
  description: 'diagramExportTextAttrs() preserves dir, lang, isolation and numbering.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramExportTextAttrs([{ text: 'Hello' }, { text: 'مرحبا', lang: 'ar', dir: 'rtl' }], { lang: 'en', dir: 'ltr', numbering: 'latn' }));
  },
});
