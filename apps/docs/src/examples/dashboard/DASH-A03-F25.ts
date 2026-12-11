import { dashboardCreateDragController } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F25',
  title: 'Programmatic Drag Control',
  description: 'P2` `beyond-baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [num('x', 'drop col', 3, 0, 10)],
  api: [{ kind: 'Function', name: 'dashboardCreateDragController', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `(() => { const log: string[] = []; const c = dashboardCreateDragController(() => ({ x: 0, y: 0 }), (id, cell) => log.push(\`\${id}@\${cell.x}\`)); c.start('tour'); c.move({ x: Number(v.x), y: 1 }); c.drop(); return log; })()`,
  render(target, v, doc) {
    const r = (() => { const log: string[] = []; const c = dashboardCreateDragController(() => ({ x: 0, y: 0 }), (id, cell) => log.push(`${id}@${cell.x}`)); c.start('tour'); c.move({ x: Number(v.x), y: 1 }); c.drop(); return log; })();
    target.append(statusLine(doc, `committed ${r.join()}`));
  },
});
