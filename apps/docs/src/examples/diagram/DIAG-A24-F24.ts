import { diagramElementLang } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F24',
  title: 'Per-element language and direction',
  description: 'diagramElementLang() lets a label declare its own lang and dir.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramElementLang({ lang: 'ar', text: 'مرحبا' }, { lang: 'en', dir: 'ltr' }), diagramElementLang({}, { lang: 'en', dir: 'ltr' })]);
  },
});
