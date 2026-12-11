import { diagramWrapLocale } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F13',
  title: 'Locale-aware wrapping',
  description: 'diagramWrapLocale() wraps by word segments, including languages without spaces.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramWrapLocale('one two three four five', 10), diagramWrapLocale('これは長い日本語の文章です', 6, 'ja')]);
  },
});
