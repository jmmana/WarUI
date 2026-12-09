import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A13-F01',
  'Framework-Agnostic Core with Vanilla DOM Binding',
  'Plain DOM: set properties and listen to events, with no framework.',
  [],
  {
    setup: (box) => {
      box.addEventListener('war-change', (e) => {
        box.title = String((e as CustomEvent<{ value: unknown }>).detail.value);
      });
    },
  },
);
