import { dashboardCreateTypeRegistry } from '@warlockcode/warui-core';
import {
  dashboardExample,
  pre,
  sel,
  statusLine,
} from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F23',
  title: 'Panel Type Registry',
  description: 'Register panel types with defaults and a renderer.',
  expectedBehavior:
    'Defaults sit under explicit values; duplicate registration throws.',
  controls: [sel('type', 'Type', ['kpi', 'note', 'unknown'])],
  api: [
    {
      kind: 'Function',
      name: 'dashboardCreateTypeRegistry',
      type: '() => registry',
      description: 'Registry of panel types.',
    },
  ],
  code: `reg.register({ name: 'kpi', defaults: { w: 2 }, render });`,
  render(target, v, doc) {
    const reg = dashboardCreateTypeRegistry();
    reg.register({
      name: 'kpi',
      defaults: { w: 2, title: 'KPI' },
      render: (d) => `kpi:${d.title ?? ''}`,
    });
    reg.register({ name: 'note', defaults: { w: 4 }, render: () => 'note' });
    const def = { id: 'x', type: String(v.type) };
    target.append(
      pre(doc, 'Resolved', JSON.stringify(reg.resolve(def))),
      statusLine(doc, `rendered: ${reg.render(def) || '(empty)'}`),
    );
  },
});
