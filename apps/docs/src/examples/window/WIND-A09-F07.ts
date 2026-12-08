import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A09-F07',
  title: 'Plural messages',
  description:
    "Counts pick the locale's plural category; a template without a fallback is rejected.",
  expected: 'Try several counts in Polish.',
  controls: [
    {
      name: 'count',
      label: 'Files',
      type: 'number',
      default: 2,
      min: 0,
      max: 100,
    },
  ],
  windows: [{ lang: 'pl', content: '<p></p>' }],
  setup: async ({ win, values }) => {
    await win.updateComplete;
    win.querySelector('p')!.textContent = win.plural(Number(values.count), {
      one: '{count} plik',
      few: '{count} pliki',
      many: '{count} plików',
      other: '{count} pliku',
    });
  },
});
