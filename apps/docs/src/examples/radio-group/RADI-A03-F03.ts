import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A03-F03', {
  title: 'Button-style radios',
  text: 'Radios look like buttons and keep radio semantics.',
  props: { variant: 'button', value: 'team' },
  setup({ element, button }) {
    for (const size of ['sm', 'md', 'lg'] as const)
      button(size, () => {
        element.size = size;
      });
  },
});
