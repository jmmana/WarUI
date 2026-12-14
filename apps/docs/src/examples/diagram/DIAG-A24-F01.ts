import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F01',
  title: 'Localizable UI strings via a messages dictionary',
  description: 'Every toolbar and find-bar string resolves by key; locale selects the bundled dictionary and messages overrides single keys.',
  expectedBehavior: 'Choosing es translates the chrome. An override changes only its key. Key mode shows the raw keys. Values are always text, never markup.',
  controls: [
    { name: 'locale', label: 'Locale', type: 'select', default: 'en', options: selectOptions(['en', 'es']) },
    { name: 'showKeys', label: 'Show message keys', type: 'checkbox', default: false },
    { name: 'undo', label: 'Override toolbar.undo', type: 'text', default: '' },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    el.locale = String(values.locale);
    el.showMessageKeys = Boolean(values.showKeys);
    el.messages = values.undo ? { 'toolbar.undo': String(values.undo) } : {};
    const out = addReadout(target);
    setTimeout(() => {
      out.textContent = ['toolbar.zoomIn', 'toolbar.undo', 'toolbar.fit'].map((k) => k + ' = ' + el.extras.t(k)).join(' | ');
    });
  },
});
