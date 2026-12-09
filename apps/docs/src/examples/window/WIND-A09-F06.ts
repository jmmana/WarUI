import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A09-F06',
  title: 'Numbering systems',
  description:
    'Digits display in the chosen system while events and data stay plain numbers.',
  expected: 'Move the window: the text uses the digits, the log does not.',
  controls: [
    {
      name: 'digits',
      label: 'Digits',
      type: 'select',
      default: 'arab',
      options: [
        { value: 'arab', label: 'Arabic-Indic' },
        { value: 'deva', label: 'Devanagari' },
        { value: 'latn', label: 'Latin' },
      ],
    },
  ],
  events: ['war-move'],
  windows: [{ textAlternative: 'visible', height: '240' }],
  setup: ({ win, values }) => {
    win.numberingSystem = String(values.digits);
  },
});
