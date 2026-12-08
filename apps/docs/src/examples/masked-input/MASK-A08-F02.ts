import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A08-F02',
  'Light, dark and auto themes',
  'Light, dark or automatic following the system.',
  {
    fields: [[['mask', '999-999']]],
    controls: [
      {
        name: 'theme',
        label: 'Theme',
        type: 'select',
        default: 'dark',
        options: ['dark', 'light', 'auto'].map((v) => ({ value: v, label: v })),
      },
    ],
    props: (v) => ({ theme: String(v['theme']) }),
    readout: ([f]) => `theme=${f!.theme}`,
    check: { expect: 'theme=dark' },
  },
);
