import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A04-F10', {
  title: 'Yes, no and boolean choices',
  text: 'The boolean preset returns true, false or unknown.',
  props: { options: undefined, preset: 'boolean', unknownOption: true },
  setup({ element, button }) {
    button('Read boolean', () => String(element.booleanValue));
  },
});
