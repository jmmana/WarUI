import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A03-F07', {
  title: 'Indicator styles and positions',
  text: 'The indicator can be a dot or a check, before, after or above.',
  props: { indicatorStyle: 'check', value: 'team' },
  setup({ element, button }) {
    for (const position of ['start', 'end', 'top'] as const)
      button(position, () => {
        element.indicatorPosition = position;
      });
  },
});
