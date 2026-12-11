import { dashboardCreateDragEvents } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F11',
  title: 'Cancelable Drag Lifecycle Events',
  description: 'P0` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [toggle('veto', 'veto beforeDragStart', false)],
  api: [{ kind: 'Function', name: 'dashboardCreateDragEvents', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `(() => { const e = dashboardCreateDragEvents(); const log: string[] = []; e.on('beforeDragStart', () => (v.veto ? false : undefined)); return { ok: e.emit('beforeDragStart', { id: 'sales' }), log }; })()`,
  render(target, v, doc) {
    const r = (() => { const e = dashboardCreateDragEvents(); const log: string[] = []; e.on('beforeDragStart', () => (v.veto ? false : undefined)); return { ok: e.emit('beforeDragStart', { id: 'sales' }), log }; })();
    target.append(statusLine(doc, `beforeDragStart allowed: ${r.ok}`));
  },
});
