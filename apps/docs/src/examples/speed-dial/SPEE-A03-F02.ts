import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A03-F02',
  'Action spacing / fan-out gap (gap="xs" | "sm" | "md" | "lg" or custom length)',
  'gap takes a preset or any CSS length.',
  {
    setup: ({ d, button }) => {
      d.closeOnOutsideClick = false;
      d.openDial();
      for (const gap of ['xs', 'md', 'lg', '2rem'])
        button(gap, () => {
          d.gap = gap;
        });
    },
    code: "d.closeOnOutsideClick = false;\nd.openDial();\nfor (const gap of ['xs', 'md', 'lg', '2rem'])\n  button(gap, () => { d.gap = gap; });",
  },
);
