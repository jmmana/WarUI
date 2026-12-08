import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A04-F09', {
  title: 'Rating and scale options',
  text: 'A scale with end labels returns a number.',
  props: {
    variant: 'scale',
    lowLabel: 'Poor',
    highLabel: 'Great',
    options: [{ value: '1' }, { value: '2' }, { value: '3' }, { value: '4' }],
  },
  setup({ element, button }) {
    button('Read number', () => String(element.valueAsNumber));
  },
});
