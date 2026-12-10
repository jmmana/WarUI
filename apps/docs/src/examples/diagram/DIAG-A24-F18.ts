import { formatDiagramShortcut } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F18',
  title: 'Localized keyboard shortcut display',
  description: 'Shortcuts such as Mod+Shift+Z render with the platform modifier symbols and localized key names.',
  expectedBehavior: 'The table updates with the locale and platform: Mod becomes Command on macOS and Ctrl elsewhere; Delete becomes Supr in Spanish.',
  controls: [
    { name: 'locale', label: 'Locale', type: 'select', default: 'es', options: selectOptions(['en', 'es', 'de', 'fr']) },
    { name: 'platform', label: 'Platform', type: 'select', default: 'other', options: selectOptions(['mac', 'other']) },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 3);
    el.locale = String(values.locale);
    const p = values.platform === 'mac' ? 'mac' : 'other';
    addTable(target, 'Shortcuts', ['Action', 'Shortcut'], ['Mod+Z', 'Mod+Shift+Z', 'Mod+Delete', 'Escape', 'Enter'].map((s) => [s, formatDiagramShortcut(s, String(values.locale), p)]));
  },
});
