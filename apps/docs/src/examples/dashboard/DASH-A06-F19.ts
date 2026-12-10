import { createDashboardPresetStore as createPresetStore } from '@warlockcode/warui-core';
import { dashboardExample, docPanels, editedPanels, lines, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F19',
  title: 'User-saved presets (create, rename, delete)',
  description: 'Users can save the current layout under a name, rename and delete it. Built-ins are protected.',
  expectedBehavior: 'Save adds a user preset; blank names are refused; deleting a built-in returns false.',
  controls: [{ name: 'name', label: 'Preset name', type: 'text', default: 'My view' }, sel('action', 'Action', ['save', 'rename', 'delete', 'delete built-in'])],
  api: [{ kind: 'Method', name: 'save / rename / remove', type: '(name | id) => id | boolean', description: 'User preset management.' }],
  code: `const id = presets.save('My view', layout); presets.rename(id, 'Renamed'); presets.remove(id);`,
  render(target, v, doc) {
    const s = createPresetStore({ overview: { name: 'Overview', panels: docPanels } });
    const id = s.save('Saved earlier', editedPanels);
    let result = '';
    if (v.action === 'save') result = `saved as ${s.save(String(v.name), editedPanels)}`;
    if (v.action === 'rename') result = `rename ${s.rename(id, String(v.name))}`;
    if (v.action === 'delete') result = `delete ${s.remove(id)}`;
    if (v.action === 'delete built-in') result = `delete built-in ${s.remove('overview')}`;
    target.append(lines(doc, 'Result', [result]), lines(doc, 'Presets', s.list().map((p) => `${p.id}: ${p.name} (${p.builtin ? 'built-in' : 'user'})`)));
  },
});
