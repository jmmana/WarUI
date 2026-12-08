import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A08-F08',
  title: 'Palettes',
  description:
    'Categorical, sequential and diverging palettes derived from the theme, previewed on window accents.',
  expected: 'Choose a palette.',
  controls: [
    {
      name: 'palette',
      label: 'Palette',
      type: 'select',
      default: 'categorical',
      options: [
        { value: 'categorical', label: 'Categorical' },
        { value: 'sequential', label: 'Sequential' },
        { value: 'diverging', label: 'Diverging' },
      ],
    },
  ],
  windows: [
    { heading: '1 Sales', x: '10', y: '10', width: '200' },
    { heading: '2 Costs', x: '230', y: '10', width: '200' },
    { heading: '3 Margin', x: '120', y: '210', width: '200' },
  ],
  setup: async ({ wins, values }) => {
    const { windowPalette } = await import('@warlockcode/warui');
    const colors = windowPalette(values.palette as 'categorical', wins.length);
    wins.forEach((win, i) =>
      win.style.setProperty('--war-window-accent', colors[i]!),
    );
  },
});
