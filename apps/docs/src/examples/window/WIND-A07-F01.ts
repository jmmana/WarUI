import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A07-F01',
  title: 'Role and accessible name',
  description:
    'A dialog role, a name from label or heading and a linked description of state, position and size.',
  expected:
    'Show the text and rename the window; the name and description follow.',
  windows: [
    {
      heading: 'Layers',
      description: 'Lists the layers of the drawing.',
      textAlternative: 'visible',
      height: '240',
    },
  ],
  setup: ({ win, button, log }) => {
    button('Set label', () => {
      win.label = 'Drawing layers';
    });
    button('Read name', async () => {
      await win.updateComplete;
      log(
        win.shadowRoot
          ?.querySelector('[role=dialog]')
          ?.getAttribute('aria-label') ?? '',
      );
    });
  },
});
