import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A07-F10', {
  title: 'Reduced motion',
  text: 'System preference is honoured and can be overridden.',
  setup({ element, button }) {
    for (const motion of ['auto', 'reduce', 'full'] as const)
      button(motion, () => {
        element.motion = motion;
      });
  },
});
