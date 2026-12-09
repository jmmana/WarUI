import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A11-F04', {
  title: 'Memory and cleanup',
  text: 'destroy releases observers and the group works again when reattached.',
  setup({ element, button }) {
    const parent = element.parentElement;
    button('Destroy', () => {
      element.destroy();
    });
    button('Reattach', () => {
      parent?.prepend(element);
    });
  },
});
