import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A07-F07',
  'CJK & tall-script line-height / label sizing safety on static labels',
  'Tall scripts keep room in static labels.',
  {
    setup: ({ d }) => {
      d.actions = [
        { id: 'a', label: 'บันทึกเป็นแบบร่าง', icon: '✎' },
        { id: 'b', label: '下書きとして保存', icon: '↓' },
        { id: 'c', label: 'प्रकाशित करें', icon: '↗' },
      ];
      d.openDial();
    },
    code: "d.actions = [{ id: 'a', label: 'บันทึกเป็นแบบร่าง', icon: '✎' }, { id: 'b', label: '下書きとして保存', icon: '↓' }, { id: 'c', label: 'प्रकाशित करें', icon: '↗' }];\nd.openDial();",
  },
);
