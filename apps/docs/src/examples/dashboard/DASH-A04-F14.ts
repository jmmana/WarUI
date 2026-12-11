import { dashboardResizeModifiers } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F14',
  title: 'Modifier keys: temporary aspect lock and centred resize',
  description: 'Holding Shift during a pointer resize temporarily locks the current aspect ratio. Holding Alt resizes symmetrically around the widget\'s centre. The modifier mapping is configurable and can be disabled.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [toggle('shift', 'Shift', false), toggle('alt', 'Alt', true)],
  api: [{ kind: 'Function', name: 'dashboardResizeModifiers', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardResizeModifiers({ x: 2, y: 2, w: 3, h: 2 }, { x: 2, y: 2, w: 5, h: 2 }, { shift: Boolean(v.shift), alt: Boolean(v.alt) })`,
  render(target, v, doc) {
    const r = dashboardResizeModifiers({ x: 2, y: 2, w: 3, h: 2 }, { x: 2, y: 2, w: 5, h: 2 }, { shift: Boolean(v.shift), alt: Boolean(v.alt) });
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
