import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  "SPEE-A02-F08",
  "Custom trigger slot content (slot=\"trigger\")",
  "slot=\"trigger\" puts your own content inside the trigger.",
  {
    setup: ({ d, el }) => {
      d.append(el('strong', 'Go', { slot: 'trigger' }));
    },
    code: "d.append(el('strong', 'Go', { slot: 'trigger' }));",
  },
);
