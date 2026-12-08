import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A03-F08',
  'Action list alignment relative to trigger (align="center" | "start" | "end")',
  'align lines the actions up with the start, centre or end of the trigger.',
  {
    setup: ({ d, button }) => {
      d.extended = true;
      d.label = 'A wide trigger to align against';
      d.closeOnOutsideClick = false;
      d.openDial();
      for (const align of ['start', 'center', 'end'] as const)
        button(align, () => {
          d.align = align;
        });
    },
    code: "d.extended = true;\nd.label = 'A wide trigger to align against';\nd.closeOnOutsideClick = false;\nd.openDial();\nfor (const align of ['start', 'center', 'end'] as const)\n  button(align, () => { d.align = align; });",
  },
);
