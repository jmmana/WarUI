import { validateLabelEdit } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F10',
  title: 'Edit validation and constraints',
  description: 'Edited labels are validated for required, length, line count and pattern before they are committed; control characters are removed.',
  expectedBehavior: 'The readout names every rule the value breaks, or confirms the cleaned value.',
  controls: [
    { name: 'value', label: 'Edited label', type: 'text', default: 'Review' },
    { name: 'max', label: 'Max length', type: 'number', default: 12, min: 1, max: 80 },
    { name: 'required', label: 'Required', type: 'checkbox', default: true },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 3);
    const r = validateLabelEdit(String(values.value), { required: Boolean(values.required), maxLength: Number(values.max), maxLines: 1 });
    addReadout(target).textContent = r.valid ? 'Valid: "' + r.value + '"' : 'Rejected: ' + r.errors.join(', ');
  },
});
