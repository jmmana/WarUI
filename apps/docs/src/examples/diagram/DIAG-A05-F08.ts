import { applyLabelOverflow, wrapDiagramLabel } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F08',
  title: 'Overflow handling',
  description: 'When a label has more lines than fit, it is clipped, ellipsized, shrunk to fit or the node grows.',
  expectedBehavior: 'Each mode reports the visible lines, font scale and extra height; ellipsis marks the cut with an ellipsis.',
  controls: [
    { name: 'mode', label: 'Overflow', type: 'select', default: 'ellipsis', options: selectOptions(['clip', 'ellipsis', 'shrink', 'grow']) },
    { name: 'lines', label: 'Max lines', type: 'number', default: 2, min: 1, max: 6 },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 3);
    const lines = wrapDiagramLabel('Validate the customer data, notify the owner and archive the request', { maxWidth: 120 });
    const r = applyLabelOverflow(lines, Number(values.lines), String(values.mode) as 'clip' | 'ellipsis' | 'shrink' | 'grow');
    addReadout(target).textContent = r.lines.join(' / ') + ' | scale ' + r.scale.toFixed(2) + ' | extra height ' + r.extraHeight + ' px | truncated ' + r.truncated;
  },
});
