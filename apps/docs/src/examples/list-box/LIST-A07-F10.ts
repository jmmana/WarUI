import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A07-F10',
  'Reduced motion',
  'Reduced motion removes row transitions.',
  {
    setup: ({ s, button }) => {
      for (const motion of ['auto', 'reduce', 'full'] as const)
        button(motion, () => {
          s.motion = motion;
        });
    },
    code: "for (const motion of ['auto', 'reduce', 'full'] as const) button(motion, () => { s.motion = motion; });",
  },
);
