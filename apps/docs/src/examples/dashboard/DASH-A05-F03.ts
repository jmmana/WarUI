import { defineBreakpoints, resolveBreakpoint } from '@warlockcode/warui-core';
import { dashboardExample, lines, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A05-F03',
  title: 'Custom breakpoint definitions',
  description: 'Replace the defaults with your own names, widths and columns.',
  expectedBehavior: 'Sets are sorted by minWidth. The first must start at 0, names and widths must be unique and columns positive integers; invalid sets are rejected with a message.',
  controls: [{ name: 'tablet', label: 'Tablet minWidth', type: 'number', default: 600 }, { name: 'desktop', label: 'Desktop minWidth', type: 'number', default: 1000 }, num('width', 'Container width (px)', 800, 0, 2000)],
  api: [{ kind: 'Function', name: 'defineBreakpoints', type: '(list) => Breakpoint[]', description: 'Validates and sorts.' }],
  code: `defineBreakpoints([{ name: 'phone', minWidth: 0, columns: 4 }, { name: 'tablet', minWidth: 600, columns: 8 }]);`,
  render(target, v, doc) {
    try {
      const set = defineBreakpoints([{ name: 'phone', minWidth: 0, columns: 4 }, { name: 'tablet', minWidth: Number(v.tablet), columns: 8 }, { name: 'desktop', minWidth: Number(v.desktop), columns: 12 }]);
      target.append(lines(doc, 'Set', set.map((b) => `${b.name}: ${b.minWidth}px, ${b.columns} columns`)), lines(doc, 'Active', [resolveBreakpoint(Number(v.width), set).name]));
    } catch (error) {
      const p = doc.createElement('p');
      p.setAttribute('role', 'alert');
      p.textContent = (error as Error).message;
      target.append(p);
    }
  },
});
