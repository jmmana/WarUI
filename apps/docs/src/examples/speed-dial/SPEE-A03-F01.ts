import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A03-F01',
  'Four-way expansion directions (direction="up" | "down" | "left" | "right")',
  'The actions fan out up, down, left or right.',
  {
    setup: ({ d, button }) => {
      d.style.margin = '9rem 12rem';
      d.closeOnOutsideClick = false;
      for (const direction of ['up', 'down', 'left', 'right'] as const)
        button(direction, () => {
          d.dialDirection = direction;
          d.openDial();
        });
    },
    code: "d.style.margin = '9rem 12rem';\nd.closeOnOutsideClick = false;\nfor (const direction of ['up', 'down', 'left', 'right'] as const)\n  button(direction, () => { d.dialDirection = direction; d.openDial(); });",
  },
);
