import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A05-F01', {
  title: 'Required and error states',
  text: 'Required groups show a linked error after interaction or submission.',
  props: { required: true },
  setup({ element, button }) {
    button('Submit', () => String(element.focusFirstError()));
  },
});
