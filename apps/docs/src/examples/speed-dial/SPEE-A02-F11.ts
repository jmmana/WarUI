import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A02-F11',
  'Action shape preset (actionShape="circle" | "rounded" | "square")',
  'actionShape makes the action buttons circles, rounded or square.',
  {
    setup: ({ d, button }) => {
      d.openDial();
      d.closeOnOutsideClick = false;
      for (const shape of ['circle', 'rounded', 'square'] as const)
        button(shape, () => {
          d.actionShape = shape;
        });
    },
    code: "d.openDial();\nd.closeOnOutsideClick = false;\nfor (const shape of ['circle', 'rounded', 'square'] as const)\n  button(shape, () => { d.actionShape = shape; });",
  },
);
