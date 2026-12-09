import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A08-F09', {
  title: 'Typography and number styling',
  text: 'Fonts are tokens, scale is adjustable and figures are tabular.',
  props: {
    fontScale: 1.25,
    options: [
      { value: 'a', label: 'Small', price: 11.11 },
      { value: 'b', label: 'Large', price: 888.88 },
    ],
  },
});
