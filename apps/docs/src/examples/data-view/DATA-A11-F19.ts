import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A11-F19',
  title: 'CSP-safe and Shadow DOM-compatible styling',
  expected:
    'Strategy constructable adopts sheets with no style element, style applies the nonce, none injects nothing. adoptStyles shares the sheets with another shadow root.',
  controls: [
    choice('strategy', 'styleStrategy', 'constructable', [
      'style',
      'constructable',
      'none',
    ]),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.keyField = 'id';
    element.theme = {
      hoverMode: 'row',
      styleNonce: 'demo-nonce',
      styleStrategy: values.strategy as 'style',
    };
    element.data = Array.from({ length: 5 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    button('Adopt into new root', () => {
      const target = document
        .createElement('div')
        .attachShadow({ mode: 'open' });
      log(`${element.adoptStyles(target)} sheets adopted`);
    });
  },
});
