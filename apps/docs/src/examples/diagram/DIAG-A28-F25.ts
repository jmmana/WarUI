import { diagramFuzzInputs, diagramSanitizeMarkup, diagramSanitizeSvg } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F25',
  title: 'Fuzz harness',
  description: 'diagramFuzzInputs() feeds seeded malformed input to the sanitizers.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const inputs = diagramFuzzInputs(7, 20); let threw = 0; for (const i of inputs) { try { diagramSanitizeMarkup(i); diagramSanitizeSvg(i); } catch { threw++; } } return { inputs: inputs.length, threw }; })());
  },
});
