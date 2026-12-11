import { dashboardResizePreview } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F06',
  title: 'Live preview: placeholder vs live content',
  description: 'Resize feedback can be a placeholder ghost that shows the snapped target cells, live resizing of the actual widget content, or both. A placeholder keeps heavy widgets cheap during the drag, while live mode gives immediate visual fidelity.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [sel('mode', 'mode', ['placeholder', 'live'])],
  api: [{ kind: 'Function', name: 'dashboardResizePreview', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardResizePreview(String(v.mode) as 'live')`,
  render(target, v, doc) {
    const r = dashboardResizePreview(String(v.mode) as 'live');
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
