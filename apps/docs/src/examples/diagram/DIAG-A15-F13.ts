import { diagramFontSubset } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F13',
  title: 'Font subsets',
  description: 'diagramFontSubset() lists only the glyphs used per font.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramFontSubset([{ fontFamily: 'Body', text: 'Hello' }, { fontFamily: 'Body', text: 'World' }, { fontFamily: 'Mono', text: '0101' }]));
  },
});
