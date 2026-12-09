import { createBreakpointTracker } from '@warlockcode/warui-core';
import { dashboardExample, lines, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A05-F20',
  title: 'Breakpoint hysteresis and debounce',
  description: 'A margin around each boundary keeps the layout from flickering when the width hovers near it.',
  expectedBehavior: 'The breakpoint only changes after the width moves the hysteresis distance past the boundary. Without hysteresis it flips at every crossing.',
  controls: [num('hysteresis', 'Hysteresis (px)', 20, 0, 100)],
  api: [{ kind: 'Function', name: 'createBreakpointTracker', type: '(breakpoints, { hysteresis, onChange }) => tracker', description: 'Stateful resolution.' }],
  code: `const t = createBreakpointTracker(breakpoints, { hysteresis: 20, onChange });
t.update(width);`,
  render(target, v, doc) {
    const changes: string[] = [];
    const t = createBreakpointTracker(undefined, { hysteresis: Number(v.hysteresis), onChange: (n, p) => changes.push(`${p.name} -> ${n.name}`) });
    const widths = [760, 770, 775, 765, 760, 745, 790, 800, 770, 740];
    const rows = widths.map((w) => `${w}px: ${t.update(w).name}`);
    target.append(lines(doc, 'Widths sweep', rows), lines(doc, 'Changes', changes.length ? changes : ['none']));
  },
});
