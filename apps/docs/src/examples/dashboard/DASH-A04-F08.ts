import { dashboardCreateResizeEvents } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F08',
  title: 'Resize lifecycle events and veto',
  description: 'The component emits resizeStart, resize (throttled) and resizeEnd events, plus resizeCancel when a resize is aborted. resizeStart and resize can be vetoed through preventDefault, and handlers can adjust the proposed size. This allows host apps to apply custom validation.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [toggle('veto', 'veto start', false)],
  api: [{ kind: 'Function', name: 'dashboardCreateResizeEvents', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `(() => { const e = dashboardCreateResizeEvents(); e.on('beforeResizeStart', () => (v.veto ? false : undefined)); return e.emit('beforeResizeStart', { id: 'sales' }); })()`,
  render(target, v, doc) {
    const r = (() => { const e = dashboardCreateResizeEvents(); e.on('beforeResizeStart', () => (v.veto ? false : undefined)); return e.emit('beforeResizeStart', { id: 'sales' }); })();
    target.append(statusLine(doc, `resize allowed: ${r}`));
  },
});
