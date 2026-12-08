import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A09-F03',
  title: 'Locale numbers',
  description:
    'Positions, sizes and counts follow the locale, including compact notation.',
  expected: 'Change the locale.',
  controls: [
    {
      name: 'locale',
      label: 'Locale',
      type: 'select',
      default: 'de',
      options: [
        { value: 'de', label: 'German' },
        { value: 'en', label: 'English' },
        { value: 'hi', label: 'Hindi' },
        { value: 'zz', label: 'Unknown' },
      ],
    },
  ],
  windows: [{ textAlternative: 'visible', height: '240' }],
  setup: ({ win, values, button, log }) => {
    win.lang = String(values.locale);
    button('Format 1234567.5', async () => {
      await win.updateComplete;
      log(
        `${win.formatNumber(1234567.5, {})} | ${win.formatNumber(1234567, { notation: 'compact' })}`,
      );
    });
  },
});
