import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A05-F12',
  title: 'Context-aware titles',
  description:
    "The heading follows the content's state, with a modified marker the taskbar repeats.",
  expected: 'Edit the document name.',
  windows: [
    { content: '<input aria-label="Document name" value="notes.txt">' },
  ],
  setup: ({ win, stage, button }) => {
    stage.after(stage.ownerDocument.createElement('war-window-taskbar'));
    const input = win.querySelector('input')!;
    let saved = input.value;
    const follow = async () => {
      const { titleFrom } = await import('@warlockcode/warui');
      titleFrom(win, input, () => ({
        title: input.value || 'Untitled',
        modified: input.value !== saved,
      }));
    };
    void follow();
    button('Save', () => {
      saved = input.value;
      input.dispatchEvent(new Event('input'));
    });
  },
});
