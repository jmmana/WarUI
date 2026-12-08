import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A07-F08', {
  title: 'Tooltips and hover content',
  text: 'Tooltips show on focus, stay while hovered and close with Escape.',
  props: {
    options: [
      { value: 'a', label: 'Standard', tooltip: 'Five working days' },
      { value: 'b', label: 'Express', tooltip: 'Next day' },
    ],
  },
});
