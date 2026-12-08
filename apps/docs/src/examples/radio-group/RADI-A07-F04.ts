import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A07-F04', {
  title: 'Screen-reader announcements',
  text: 'A live region announces choices, with selectable verbosity.',
  props: { announce: 'verbose' },
  setup({ element, button }) {
    for (const level of ['off', 'polite', 'verbose'] as const)
      button(level, () => {
        element.announce = level;
      });
  },
});
