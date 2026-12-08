import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A05-F01',
  title: 'Form window',
  description:
    'Save and cancel, a dirty mark and a confirmation before discarding edits.',
  expected: 'Type something, then close: you are asked to discard.',
  windows: [{ open: false }],
  setup: ({ stage, button, log }) => {
    button('Edit contact', async () => {
      const { formWindow } = await import('@warlockcode/warui');
      const form = stage.ownerDocument.createElement('form');
      form.innerHTML = '<label>Name <input name="name" required></label>';
      formWindow({
        form,
        container: stage,
        heading: 'Contact',
        boundary: 'parent',
        onSave: (data) => log(`saved ${data.get('name') as string}`),
      });
    });
  },
});
