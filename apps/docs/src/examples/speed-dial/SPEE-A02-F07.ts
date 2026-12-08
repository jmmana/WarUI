import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A02-F07',
  'Dynamic action updates while speed dial is open',
  'Replacing actions while open updates the dial in place.',
  {
    setup: ({ d, button }) => {
      d.closeOnOutsideClick = false;
      d.openDial();
      let n = 0;
      button('Add while open', () => {
        n += 1;
        d.actions = [
          ...(d.actions ?? []),
          { id: `x${n}`, label: `Extra ${n}`, icon: String(n) },
        ];
      });
      button('Remove last', () => {
        d.actions = d.actions?.slice(0, -1);
      });
    },
    code: "d.closeOnOutsideClick = false;\nd.openDial();\nlet n = 0;\nbutton('Add while open', () => { n += 1; d.actions = [...(d.actions ?? []), { id: `x${n}`, label: `Extra ${n}`, icon: String(n) }]; });\nbutton('Remove last', () => { d.actions = d.actions?.slice(0, -1); });",
  },
);
