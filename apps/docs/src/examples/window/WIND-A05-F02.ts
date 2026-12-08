import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A05-F02',
  title: 'Confirm, alert and prompt',
  description: 'Promise-based dialogs that queue one after another.',
  expected: 'Ask for several at once and answer them in turn.',
  windows: [{ open: false }],
  setup: ({ stage, button, log }) => {
    button('Queue three', async () => {
      const { alertWindow, confirmWindow, promptWindow } =
        await import('@warlockcode/warui');
      const base = { container: stage, boundary: 'parent' as const };
      void alertWindow('The export finished.', {
        ...base,
        heading: 'Alert',
      }).then(() => log('alert closed'));
      void confirmWindow('Delete the draft?', {
        ...base,
        heading: 'Confirm',
      }).then((ok) => log(`confirm: ${ok}`));
      void promptWindow('New name', {
        ...base,
        heading: 'Prompt',
        value: 'draft',
      }).then((name) => log(`prompt: ${name}`));
    });
  },
});
