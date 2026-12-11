import {
  dashboardSerializeDefinitions,
  dashboardRestoreDefinitions,
} from '@warlockcode/warui-core';
import { dashboardExample, pre, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F25',
  title: 'Serializable Definitions with Content References',
  description:
    'Functions are dropped; content references are resolved on restore.',
  expectedBehavior:
    'JSON never contains functions and a contentRef is replaced by the resolved content.',
  controls: [toggle('known', 'Resolve reference', true)],
  api: [
    {
      kind: 'Function',
      name: 'dashboardSerializeDefinitions',
      type: '(defs) => string',
      description: 'Serializes definitions.',
    },
    {
      kind: 'Function',
      name: 'dashboardRestoreDefinitions',
      type: '(json, resolve) => defs',
      description: 'Restores them.',
    },
  ],
  code: `dashboardRestoreDefinitions(json, (ref) => library[ref]);`,
  render(target, v, doc) {
    const json = dashboardSerializeDefinitions([
      { id: 'a', contentRef: 'welcome' },
    ]);
    const back = dashboardRestoreDefinitions(json, (r) =>
      v.known && r === 'welcome' ? 'Welcome text' : undefined,
    );
    target.append(
      pre(doc, 'JSON', json),
      pre(doc, 'Restored', JSON.stringify(back)),
    );
  },
});
