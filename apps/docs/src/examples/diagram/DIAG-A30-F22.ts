import { diagramTypeLocalize } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F22',
  title: 'Translations and RTL',
  description: 'diagramTypeLocalize() switches locales at runtime.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['en', 'es', 'ar'].map((l) => diagramTypeLocalize('zoomIn', l, { en: { zoomIn: 'Zoom in' }, es: { zoomIn: 'Acercar' }, ar: { zoomIn: 'تكبير' } })));
  },
});
