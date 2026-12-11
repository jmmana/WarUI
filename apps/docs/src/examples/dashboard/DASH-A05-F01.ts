import { defaultBreakpoints, resolveBreakpoint } from '@warlockcode/warui-core';
import { dashboardExample, lines, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A05-F01',
  title: 'Default breakpoint set',
  description: 'Five named breakpoints (xs, sm, md, lg, xl) apply from their minimum width upward.',
  expectedBehavior: 'The widest breakpoint whose minWidth is at or below the container width is active. Width 767 is sm, 768 is md.',
  controls: [num('width', 'Container width (px)', 900, 0, 2000)],
  api: [{ kind: 'Constant', name: 'defaultBreakpoints', type: 'Breakpoint[]', description: 'xs 0, sm 480, md 768, lg 1024, xl 1440.' }, { kind: 'Function', name: 'resolveBreakpoint', type: '(width, breakpoints?) => Breakpoint', description: 'Active breakpoint.' }],
  code: `resolveBreakpoint(900); // { name: 'md', minWidth: 768, columns: 8 }`,
  render(target, v, doc) {
    const active = resolveBreakpoint(Number(v.width));
    target.append(lines(doc, 'Breakpoints', defaultBreakpoints.map((b) => `${b.name === active.name ? '> ' : ''}${b.name}: from ${b.minWidth}px, ${b.columns} columns`)), lines(doc, 'Active', [active.name]));
  },
});
