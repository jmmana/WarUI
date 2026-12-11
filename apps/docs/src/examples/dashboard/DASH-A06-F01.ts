import { serializeLayout, stringifyDashboardLayout as stringifyLayout } from '@warlockcode/warui-core';
import { dashboardExample, docItems, pre, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F01',
  title: 'Serialize layout to JSON',
  description: 'The layout is captured as a versioned JSON document with one record per panel.',
  expectedBehavior: 'The document carries the current layout version and panels in reading order. Repeated captures of an unchanged layout produce identical text.',
  controls: [toggle('pretty', 'Pretty-print', true), toggle('meta', 'Include meta')],
  api: [
    { kind: 'Function', name: 'serializeLayout', type: '(items, options) => { document, warnings }', description: 'Builds a LayoutDocument.' },
    { kind: 'Type', name: 'LayoutDocument', type: '{ version, panels, meta?, breakpoints? }', description: 'The persisted shape.' },
  ],
  code: `const { document } = serializeLayout(items, { meta: { name: 'Sales' } });
const json = stringifyLayout(document, true);`,
  render(target, v, doc) {
    const { document } = serializeLayout(docItems, v.meta ? { meta: { name: 'Sales' } } : {});
    target.append(pre(doc, 'Layout JSON', stringifyLayout(document, Boolean(v.pretty))));
  },
});
