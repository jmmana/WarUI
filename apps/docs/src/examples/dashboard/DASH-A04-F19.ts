import { dashboardDimensionLabel } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F19',
  title: 'Dimension overlay during resize',
  description: 'While a resize is in progress, an optional tooltip shows the current size in cells and/or pixels. A formatter function lets consumers customise the text. This helps users hit exact target sizes.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [sel('unit', 'unit', ['cells', 'px'])],
  api: [{ kind: 'Function', name: 'dashboardDimensionLabel', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardDimensionLabel({ w: 4, h: 2 }, String(v.unit) as 'px', { width: 412.4, height: 180 })`,
  render(target, v, doc) {
    const r = dashboardDimensionLabel({ w: 4, h: 2 }, String(v.unit) as 'px', { width: 412.4, height: 180 });
    target.append(statusLine(doc, String(r)));
  },
});
