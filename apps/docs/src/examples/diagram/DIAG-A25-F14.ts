import { DIAGRAM_TOKENS } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F14',
  title: 'Style cascade inspector',
  description: 'For every token the inspector shows the default, the computed value and whether this diagram overrides it.',
  expectedBehavior: 'Overriding a token marks its row as overridden; clearing returns it to the default.',
  controls: [{ name: 'override', label: 'Override node-radius', type: 'checkbox', default: true }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    el.extras.setTokens(values.override ? { 'node-radius': '14px' } : {});
    setTimeout(() => {
      const over = el.extras.getOverriddenTokens();
      addTable(target, 'Cascade', ['Token', 'Default', 'Computed', 'Source'], DIAGRAM_TOKENS.filter((t) => t.category === 'shape' || over.includes(t.name)).map((t) => [t.name, t.default, el.getToken(t.name), over.includes(t.name) ? 'override' : 'default']));
    });
  },
});
