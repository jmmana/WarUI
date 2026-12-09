import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A01-F12',
  title: 'Window templates and presets',
  description: 'Named templates carry default size, position and chrome.',
  expected: 'Each button creates a consistent window from data.',
  windows: [{ open: false }],
  setup: ({ stage, button }) => {
    const create = async (
      heading: string,
      width: string,
      resizable: boolean,
    ) => {
      const { windows } = await import('@warlockcode/warui');
      windows.define(heading, {
        heading,
        width,
        height: '160',
        resizable,
        boundary: 'parent',
      });
      windows.create(heading, stage);
    };
    button('New inspector', () => create('Inspector', '220', false));
    button('New editor', () => create('Editor', '360', true));
  },
});
