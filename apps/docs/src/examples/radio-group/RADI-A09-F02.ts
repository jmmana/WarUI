import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A09-F02', {
  title: 'Translatable strings',
  text: 'Built-in texts are replaced per group or globally.',
  props: { clearable: true, allowOther: true },
  setup({ element, button }) {
    button('Español', () => {
      element.messages = { none: 'Ninguno', other: 'Otro' };
    });
  },
});
