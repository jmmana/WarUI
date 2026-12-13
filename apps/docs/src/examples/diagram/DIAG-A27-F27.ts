import { diagramContextPrefs } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F27',
  title: 'Locale, direction and motion',
  description: 'diagramContextPrefs() reads preferences from context or the DOM.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramContextPrefs({ locale: 'ar' }), diagramContextPrefs({}, { lang: 'fr', prefersReducedMotion: true })]);
  },
});
