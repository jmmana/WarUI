import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A11-F13',
  title: 'CSS cascade layer ordering',
  expected:
    'Built-in theme CSS lives in @layer war.* (base, theme, states, parts, motion, user), so unlayered app CSS wins at any specificity. The audit lists unlayered styles and !important uses.',
  controls: [choice('layers', 'layers', 'on', ['on', 'off'])],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.keyField = 'id';
    element.theme = { hoverMode: 'row', layers: values.layers === 'on' };
    element.data = Array.from({ length: 5 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    button('Audit', () => log(JSON.stringify(element.auditLayers())));
  },
});
