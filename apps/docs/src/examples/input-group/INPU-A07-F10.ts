import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A07-F10',
  'Reduced motion',
  'Motion can be reduced or kept; states stay clear.',
  {
    attributes: [
      ['label', 'Floating label'],
      ['label-placement', 'floating'],
    ],
    setup: ({ g, button }) => {
      for (const motion of ['auto', 'reduce', 'full'] as const)
        button(motion, () => {
          g.motion = motion;
          g.value = g.value ? '' : 'filled';
        });
    },
    code: "for (const motion of ['auto', 'reduce', 'full'] as const) button(motion, () => { g.motion = motion; g.value = g.value ? '' : 'filled'; });",
  },
);
