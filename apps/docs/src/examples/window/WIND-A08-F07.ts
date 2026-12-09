import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A08-F07',
  title: 'Brand theming kit',
  description:
    'A theme built from a brand colour, radius and font, with a contrast check and plain tokens.',
  expected: 'Pick a colour and apply the generated tokens.',
  controls: [
    { name: 'color', label: 'Brand colour', type: 'text', default: '#5b3fd6' },
  ],
  setup: ({ win, values, button, log }) => {
    button('Apply brand', async () => {
      const { createWindowTheme } = await import('@warlockcode/warui');
      const theme = createWindowTheme({
        color: String(values.color),
        radius: '14px',
      });
      for (const [name, value] of Object.entries(theme.tokens))
        win.style.setProperty(name, value);
      log(`contrast ${theme.contrast}:1 ${JSON.stringify(theme.tokens)}`);
    });
  },
});
