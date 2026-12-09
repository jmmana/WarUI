import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A05-F10',
  'Reduced motion',
  'motion="reduce" removes the animations; auto follows the system.',
  {
    setup: ({ d, button }) => {
      d.transition = 'scale';
      d.duration = 500;
      for (const motion of ['auto', 'reduce', 'full'] as const)
        button(motion, () => {
          d.motion = motion;
          void d.show();
        });
    },
    code: "d.transition = 'scale';\nd.duration = 500;\nfor (const motion of ['auto', 'reduce', 'full'] as const)\n  button(motion, () => { d.motion = motion; void d.show(); });",
  },
);
