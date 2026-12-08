import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A05-F12',
  'Dark mode and density',
  'Dark theme and compact or comfortable density, per field or inherited from a parent.',
  {
    fields: [[['mask', '999']]],
    controls: [
      {
        name: 'density',
        label: 'Density',
        type: 'select',
        default: 'compact',
        options: ['compact', 'standard', 'comfortable'].map((v) => ({
          value: v,
          label: v,
        })),
      },
      {
        name: 'theme',
        label: 'Theme',
        type: 'select',
        default: 'dark',
        options: ['dark', 'light', 'auto'].map((v) => ({ value: v, label: v })),
      },
    ],
    props: (v) => ({
      density: String(v['density']) as 'compact',
      theme: String(v['theme']),
    }),
    readout: ([f]) => `${f!.density} ${f!.theme}`,
    check: { expect: 'compact dark' },
  },
);
