import { isSafeTokenValue } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F25',
  title: 'CSP-safe and Shadow DOM-compatible styling',
  description: 'Theme overrides are applied as custom properties through the CSSOM (no style attributes are written for themes) and token values are screened for injection.',
  expectedBehavior: 'The readout reports how many style attributes exist inside the shadow root and tells whether the typed value is safe to apply.',
  controls: [{ name: 'value', label: 'Candidate token value', type: 'text', default: '4px' }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    const out = addReadout(target);
    setTimeout(() => {
      const inline = el.shadowRoot?.querySelectorAll('[style]').length ?? 0;
      out.textContent = 'Inline style attributes in shadow DOM: ' + inline + '; "' + String(values.value) + '" safe: ' + isSafeTokenValue(String(values.value));
    }, 50);
  },
});
