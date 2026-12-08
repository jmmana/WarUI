import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A01-F09',
  'Disabled trigger (disabled="true") & per-action disabled state',
  'The whole dial or a single action can be disabled.',
  {
    setup: ({ d, button }) => {
      d.actions = [
        { id: 'a', label: 'Allowed', icon: '✓' },
        {
          id: 'b',
          label: 'Not allowed',
          icon: '×',
          disabled: true,
          reason: 'Needs a licence',
        },
      ];
      button('Toggle disabled trigger', () => {
        d.disabled = !d.disabled;
      });
    },
    code: "d.actions = [{ id: 'a', label: 'Allowed', icon: '✓' }, { id: 'b', label: 'Not allowed', icon: '×', disabled: true, reason: 'Needs a licence' }];\nbutton('Toggle disabled trigger', () => { d.disabled = !d.disabled; });",
  },
);
