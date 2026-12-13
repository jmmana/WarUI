import { diagramTypeLocalize } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F26',
  title: 'Localized types',
  description: 'diagramTypeLocalize() resolves resources and text direction.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['en', 'es', 'ar'].map((l) => diagramTypeLocalize('process', l, { en: { process: 'Process' }, es: { process: 'Proceso' } })));
  },
});
