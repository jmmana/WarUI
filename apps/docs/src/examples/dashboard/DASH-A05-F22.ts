import { dashboardExportResponsive, dashboardImportResponsive } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A05-F22',
  title: 'Responsive Layout Serialization',
  description: 'The complete responsive state can be exported to, and imported from, versioned JSON. This state covers explicit layouts, derivation settings, visibility, and constraints, so apps can persist user customizations for every screen size.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [toggle('pretty', 'include hidden panel', true)],
  api: [{ kind: 'Function', name: 'dashboardExportResponsive', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardImportResponsive(dashboardExportResponsive({ layouts: { lg: [] }, derive: { md: 'lg' }, hidden: v.pretty ? { sm: ['kpi'] } : {}, constraints: {} }))`,
  render(target, v, doc) {
    const r = dashboardImportResponsive(dashboardExportResponsive({ layouts: { lg: [] }, derive: { md: 'lg' }, hidden: v.pretty ? { sm: ['kpi'] } : {}, constraints: {} }));
    target.append(statusLine(doc, `round trip ${r.state ? 'ok' : r.error} ${JSON.stringify(r.state?.hidden)}`));
  },
});
