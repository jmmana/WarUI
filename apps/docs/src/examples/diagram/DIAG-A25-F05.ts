import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F05',
  title: 'Overriding design tokens',
  description: 'Any --war-diagram-* token can be overridden on one diagram with setTokens(); values that could inject CSS are rejected.',
  expectedBehavior: 'Changing the radius or stroke restyles this diagram only; an unsafe value is reported as rejected and nothing is applied for it.',
  controls: [
    { name: 'radius', label: 'node-radius', type: 'text', default: '12px' },
    { name: 'value', label: 'Raw value', type: 'text', default: 'url(x)' },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const rejected = el.extras.setTokens({ 'node-radius': String(values.radius), 'edge-width': String(values.value) });
    const out = addReadout(target);
    setTimeout(() => {
      out.textContent = 'node-radius = ' + el.getToken('node-radius') + '; rejected: ' + (rejected.join(', ') || 'none');
    });
  },
});
