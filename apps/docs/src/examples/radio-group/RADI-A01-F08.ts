import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A01-F08', {
  title: 'Other option with text',
  text: 'Choosing Other reveals a text field that is validated.',
  props: { allowOther: true, showError: 'always' },
  setup({ element, button }) {
    button('Read', () => ({ value: element.value, other: element.otherText }));
  },
});
