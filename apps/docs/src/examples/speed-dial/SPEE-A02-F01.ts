import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A02-F01',
  'Action items definition (actions: id, label, icon, disabled)',
  'Actions are plain objects; getActionCount reports how many are shown.',
  {
    setup: ({ d, log, button }) => {
      button('Add an action', () => {
        d.actions = [
          ...(d.actions ?? []),
          { id: `n${d.getActionCount()}`, label: 'New', icon: '+' },
        ];
      });
      button('getActionCount()', () => log(d.getActionCount()));
    },
    code: "button('Add an action', () => { d.actions = [...(d.actions ?? []), { id: `n${d.getActionCount()}`, label: 'New', icon: '+' }]; });\nbutton('getActionCount()', () => log(d.getActionCount()));",
  },
);
