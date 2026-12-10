import { generateThemeCss } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F21',
  title: 'Theme builder generating plain CSS',
  description: 'The builder applies token overrides live and emits the same overrides as plain CSS to paste into a stylesheet.',
  expectedBehavior: 'Editing a field updates the diagram and the generated CSS block; unsafe values never reach the CSS.',
  controls: [
    { name: 'radius', label: 'node-radius', type: 'text', default: '10px' },
    { name: 'width', label: 'edge-width', type: 'text', default: '2px' },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const tokens = { 'node-radius': String(values.radius), 'edge-width': String(values.width) };
    el.extras.setTokens(tokens);
    const pre = target.ownerDocument.createElement('pre');
    pre.textContent = generateThemeCss(tokens, 'war-diagram.brand');
    target.append(pre);
  },
});
