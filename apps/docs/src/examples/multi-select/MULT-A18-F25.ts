import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A18-F25',
  'Text expansion and script-aware layout resilience',
  'Long scripts wrap or truncate without clipping.',
  [['tag-max-width', '140']],
  {
    setup: (f) => {
      f.options = [
        'สวัสดีครับยินดีต้อนรับ',
        'Donaudampfschifffahrtsgesellschaft',
        'こんにちは世界',
      ];
      f.value = [...(f.options as string[])];
    },
    actions: [
      [
        'Wider',
        (f) => {
          f.tagMaxWidth = 260;
        },
      ],
    ],
  },
);
