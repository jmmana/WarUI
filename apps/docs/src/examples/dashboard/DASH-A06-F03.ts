import { createLayoutStore } from '@warlockcode/warui-core';
import { dashboardExample, docItems, lines, sel } from '../../lib/dashboard-demo.js';

const wide = docItems.map((p) => ({ ...p, w: Math.min(12, p.w + 2) }));

export default dashboardExample({
  featureId: 'DASH-A06-F03',
  title: 'Uncontrolled mode with defaultLayout',
  description: 'defaultLayout seeds the dashboard once; later prop changes are ignored until a remount.',
  expectedBehavior: 'Changing the preset after mount does not alter the dashboard. A remount reads the new value. User changes are reported by layoutChange.',
  controls: [sel('preset', 'defaultLayout prop', ['compact', 'wide']), sel('remount', 'Remount with the prop', ['no', 'yes'])],
  api: [{ kind: 'Option', name: 'defaultLayout', type: 'PanelRecord[]', description: 'Initial layout, read once.' }, { kind: 'Event', name: 'layoutChange', type: '(layout, meta)', description: 'Fires on user changes.' }],
  code: `const store = createLayoutStore({ defaultLayout, onLayoutChange });
// later prop changes are ignored; remount to apply them`,
  render(target, v, doc) {
    const first = createLayoutStore({ defaultLayout: docItems.map((p) => ({ ...p })) });
    const prop = v.preset === 'wide' ? wide : docItems;
    const store = v.remount === 'yes' ? createLayoutStore({ defaultLayout: prop.map((p) => ({ ...p })) }) : first;
    target.append(lines(doc, 'Current widths', store.getLayout().map((p) => `${p.id}: w ${p.w}`)), lines(doc, 'Hint', [v.remount === 'yes' ? 'Remounted: the new defaultLayout was read.' : 'Mounted with compact; prop changes after mount are ignored.']));
  },
});
