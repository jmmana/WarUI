import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A03-F11', {
  title: 'Label placement and wrapping',
  text: 'Labels sit after, before or below, and long ones truncate with a title.',
  props: {
    truncate: true,
    options: [
      { value: 'a', label: 'A very long label that will not fit on one line' },
      { value: 'b', label: 'Short' },
    ],
  },
  setup({ element, button }) {
    for (const position of ['end', 'start', 'below'] as const)
      button(position, () => {
        element.labelPosition = position;
      });
  },
});
