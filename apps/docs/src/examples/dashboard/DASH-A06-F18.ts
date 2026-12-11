import { createDashboardPresetStore as createPresetStore } from '@warlockcode/warui-core';
import { dashboardExample, docPanels, geometryMap, lines, miniGeometry, sel } from '../../lib/dashboard-demo.js';

const store = () => createPresetStore({
  overview: { name: 'Overview', panels: docPanels },
  focus: { name: 'Focus', panels: [{ id: 'revenue', x: 0, y: 0, w: 12, h: 3 }, { id: 'orders', x: 0, y: 3, w: 6, h: 1 }, { id: 'traffic', x: 6, y: 3, w: 6, h: 1 }] },
  compact: { name: 'Compact', panels: docPanels.map((p) => ({ ...p, w: Math.max(2, Math.floor(p.w / 2)), x: Math.floor(p.x / 2) })) },
});

export default dashboardExample({
  featureId: 'DASH-A06-F18',
  title: 'Built-in named layout presets',
  description: 'Named presets apply a whole layout in one change.',
  expectedBehavior: 'Selecting a preset replaces the layout with reason preset. Built-in presets cannot be renamed or deleted.',
  controls: [sel('preset', 'Preset', ['overview', 'focus', 'compact'])],
  api: [{ kind: 'Function', name: 'createPresetStore', type: '(builtins) => PresetStore', description: 'Preset registry.' }],
  code: `const presets = createPresetStore({ overview: { name: 'Overview', panels } });
presets.get('overview');`,
  render(target, v, doc) {
    const s = store();
    target.append(geometryMap(doc, miniGeometry(), s.get(String(v.preset)) ?? [], `Preset ${v.preset}`), lines(doc, 'Presets', s.list().map((p) => `${p.name} (${p.builtin ? 'built-in' : 'user'})`)));
  },
});
