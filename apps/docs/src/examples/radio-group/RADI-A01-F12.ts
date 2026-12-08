import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A01-F12', {
  title: 'Option ids, names and test hooks',
  text: 'Options have stable ids and test ids, and duplicates are reported.',
  props: { name: 'plan', optionId: (option) => `plan-${option.value}` },
  setup({ element, button }) {
    button('Diagnose', () => element.diagnostics());
  },
});
