import { exportDesignTokens, importDesignTokens } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F23',
  title: 'Theme import/export in design-token JSON',
  description: 'Token overrides export to a design-token JSON file ( and ) and import back with validation.',
  expectedBehavior: 'The JSON round-trips; a malformed file or an unsafe value is reported and nothing from it is applied.',
  controls: [{ name: 'json', label: 'Import JSON', type: 'text', default: '{"node-radius":{"$value":"6px"}}' }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    const r = importDesignTokens(String(values.json));
    el.extras.setTokens(r.tokens);
    const out = addReadout(target);
    out.textContent = 'Errors: ' + (r.errors.join(', ') || 'none') + ' | Export: ' + exportDesignTokens(r.tokens).replace(/\s+/g, ' ');
  },
});
