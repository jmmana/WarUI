import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A09-F09',
  title: 'Units',
  description:
    'Sizes can be described in pixels, inches or centimetres, placed as the locale does.',
  expected: 'Change the unit.',
  controls: [
    {
      name: 'unit',
      label: 'Unit',
      type: 'select',
      default: 'centimeter',
      options: [
        { value: 'centimeter', label: 'Centimetres' },
        { value: 'inch', label: 'Inches' },
        { value: '', label: 'Pixels' },
      ],
    },
  ],
  windows: [{ textAlternative: 'visible', height: '240', lang: 'fr' }],
  setup: ({ win, values }) => {
    win.unit = values.unit as 'inch';
  },
});
