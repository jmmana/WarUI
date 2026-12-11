import { dashboardHandleVisibility } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, sel, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F15',
  title: 'Handle visibility modes',
  description: 'This feature controls when handles are visible: always, on hover, on focus-within, when the widget is selected, or never. In \'never\' mode the widget can still be resized with the keyboard or the API. Visibility is separate from enablement.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [sel('mode', 'mode', ['always', 'hover', 'focus', 'never']), toggle('hover', 'hovered', false)],
  api: [{ kind: 'Function', name: 'dashboardHandleVisibility', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardHandleVisibility(String(v.mode) as 'hover', { hover: Boolean(v.hover) })`,
  render(target, v, doc) {
    const r = dashboardHandleVisibility(String(v.mode) as 'hover', { hover: Boolean(v.hover) });
    target.append(statusLine(doc, `visible: ${r}`));
  },
});
