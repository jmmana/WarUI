import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A11-F02', {
  title: 'Large data sets',
  text: 'Rendering is capped, the choice stays and diagnostics say what is shown.',
  props: {
    maxItems: 20,
    searchable: true,
    value: '500',
    options: Array.from({ length: 1000 }, (_, i) => ({ value: `${i + 1}` })),
  },
  setup({ element, button }) {
    button('Diagnose', () => element.diagnostics());
  },
});
