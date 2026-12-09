import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A07-F02',
  'Bidirectional text isolation (dir="auto") for mixed LTR/RTL action labels',
  'Each label is isolated, so mixed scripts keep their order.',
  {
    setup: ({ d }) => {
      d.actions = [
        { id: 'a', label: 'ملف PDF (v2)', icon: '↓' },
        { id: 'b', label: 'Share to קבוצה', icon: '↗' },
      ];
      d.openDial();
    },
    code: "d.actions = [{ id: 'a', label: 'ملف PDF (v2)', icon: '↓' }, { id: 'b', label: 'Share to קבוצה', icon: '↗' }];\nd.openDial();",
  },
);
