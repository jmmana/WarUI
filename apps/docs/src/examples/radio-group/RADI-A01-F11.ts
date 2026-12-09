import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A01-F11', {
  title: 'Option tooltips and help',
  text: 'Help text is always visible and tooltips show on hover or focus.',
  props: {
    options: [
      {
        value: 'a',
        label: 'Standard',
        tooltip: 'Arrives in five days',
        helpText: 'Free over a minimum order',
      },
      { value: 'b', label: 'Express', tooltip: 'Arrives tomorrow' },
    ],
  },
});
