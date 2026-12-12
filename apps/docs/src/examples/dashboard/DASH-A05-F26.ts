import { dashboardSizeClass } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A05-F26',
  title: 'Panel-Level Size Classes',
  description: 'Each panel receives its own size class (compact, regular, or expanded) based on its rendered width, as an attribute and through a context API. Panel content can then adapt, for example by hiding a chart legend, independently of the dashboard breakpoint.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [num('width', 'panel width px', 400, 100, 900)],
  api: [{ kind: 'Function', name: 'dashboardSizeClass', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardSizeClass(Number(v.width))`,
  render(target, v, doc) {
    const r = dashboardSizeClass(Number(v.width));
    target.append(statusLine(doc, `size class ${r}`));
  },
});
