import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A04-F05', {
  title: 'Size and variant pickers',
  text: 'Sold out sizes are disabled and say why.',
  props: {
    variant: 'tile',
    options: [
      { value: 's', label: 'S', availability: 3 },
      { value: 'm', label: 'M', availability: 1 },
      {
        value: 'l',
        label: 'L',
        availability: 0,
        disabledReason: 'Back in May',
      },
    ],
  },
});
